#!/usr/bin/env python3
"""Anima fotos fijas para usarlas de fondo en una escena, sin generar contenido nuevo: mueve la
cámara, hace titilar las luces que ya están en la foto, agrega brillos y resplandores suaves y
puede deslizar una parte recortada (por ejemplo, una tarjeta que sale de un sobre).

Uso:
  python3 herramientas/animar_foto.py videos/AAAA-MM-DD_tema/animaciones.json [--solo id] [--previa]

Por cada clip escribe <carpeta de la receta>/trabajo/fondos/<id>.mp4 (30 cuadros/s, sin audio),
listo para usar como "video" de una escena de montaje.json. Con --previa guarda en cambio
trabajo/fondos/previa-<id>.jpg con cuatro cuadros (inicio, un tercio, dos tercios y final).

La receta (JSON) tiene "formato" (9x16, 16x9 o 1x1) y una lista de "clips":

  {"id": "regalo", "imagen": "biblioteca/medios/.../foto.png", "dur": 5,
   "extension": {"arriba": 320, "abajo": 220, "color": "#0E2248",
                 "modo_arriba": "espejo", "modo_abajo": "color"},
   "camara": {"desde": {"ancho": 1122, "centro": [561, 640]},
              "hasta": {"ancho": 1060, "centro": [561, 700]}, "curva": "suave"},
   "efectos": [{"tipo": "titilar", ...}, ...]}

Todas las coordenadas van en píxeles de la foto original (y negativa = extensión de arriba).
"ancho" es cuántos píxeles de la foto entran a lo ancho del cuadro: con 1080 de salida, un ancho
menor que 900 amplía la foto más de un 120 % (el manual no lo permite, salvo fondos desenfocados).

Extensión: cuando la foto no llena el formato (una 4:5 en 9:16), se completa arriba y abajo.
  "espejo"  refleja el borde, lo desenfoca cada vez más y lo funde con "color"
  "color"   color liso; los últimos "fundido" píxeles de la foto (por defecto 90) se funden con él

Efectos (todos opcionales; "inicio" y "dur" en segundos del clip):
  titilar     luces chicas que ya están en la foto se apagan y prenden apenas, cada una a su ritmo.
              zona [x0,y0,x1,y1], umbral (0–1, brillo mínimo, 0.72), intensidad (0.6), velocidad (Hz, 0.8)
  destello    un brillo que cruza una superficie de color (una cinta de raso, una tarjeta).
              zona, color ("naranja" o "claro"), inicio, dur, angulo (grados, 20), ancho (px, 70), intensidad (0.45)
  resplandor  luz cálida que crece. forma "elipse" (centro, radio [rx, ry]) o "linea" (de [x,y], a [x,y],
              grosor); color, intensidad (0.35), inicio, subida (s), pulso (0–0.3, respiración)
  led         una luz chica que se enciende con un parpadeo. centro, radio, color, encendido (s), intensidad
  trazos      líneas finas de circuito que se dibujan solas. lineas [[[x,y], …], …], color, opacidad (0.2),
              grosor (2), inicio, dur
  estela      un pulso de luz que recorre lo más brillante de una zona. zona, umbral, inicio, dur,
              desde_x, hasta_x, ancho, intensidad
  deslizar    una parte recortada entra desde "desde" ([dx, dy] px) hasta su lugar. capa (polígono de la
              parte que se mueve), frente (polígono de lo que queda delante), frente_zona [x0,y0,x1,y1]
              (adentro, lo que no es claro también queda delante), inicio, dur. El hueco que deja se
              rellena con un degradé de lo que lo rodea. Con relleno_linea [[x,y],[x,y]] (el borde de lo
              que está detrás, como el dorso de un sobre), debajo de esa línea va relleno_color liso.
              Usar desplazamientos chicos (hasta ~150 px)
  desenfocar  foco que se va (o fondo siempre desenfocado). inicio, dur (0 = desde el principio), radio (px
              de salida), oscurecer (0–1)
"""
import argparse
import concurrent.futures as cf
import json
import math
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
TAMANOS = {"16x9": (1920, 1080), "9x16": (1080, 1920), "1x1": (1080, 1080)}
FPS = 30
NOCHE = "#0E2248"


# ---------------------------------------------------------------- utilidades

# Las fotos y videos de la biblioteca pueden estar fuera del repositorio, por ejemplo en la carpeta de
# Google Drive para computadoras: la variable IITA_MEDIOS la indica. En los montajes y en el catálogo las
# rutas se siguen escribiendo como biblioteca/medios/…
MEDIOS_EXTERNOS = os.environ.get("IITA_MEDIOS", "").strip()


def ruta(p):
    p = Path(p)
    if p.is_absolute():
        return p
    if MEDIOS_EXTERNOS and p.parts[:2] == ("biblioteca", "medios"):
        return Path(MEDIOS_EXTERNOS).expanduser().joinpath(*p.parts[2:])
    return RAIZ / p


def hex_rgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], dtype=np.float32)


def suave(x):
    """Curva seno de entrada y salida, para x entre 0 y 1."""
    x = min(max(x, 0.0), 1.0)
    return 0.5 - 0.5 * math.cos(math.pi * x)


def escalon(a, b, x):
    """smoothstep sobre arrays o números."""
    t = np.clip((x - a) / max(b - a, 1e-6), 0, 1)
    return t * t * (3 - 2 * t)


def caja(a, r, eje):
    """Promedio móvil de ancho 2r+1 a lo largo de un eje, con bordes repetidos."""
    if r < 1:
        return a
    pad = [(0, 0)] * a.ndim
    pad[eje] = (r + 1, r)
    c = np.cumsum(np.pad(a, pad, mode="edge"), axis=eje, dtype=np.float64)
    n = a.shape[eje]
    alto = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=eje)
    bajo = np.take(c, np.arange(0, n), axis=eje)
    return ((alto - bajo) / (2 * r + 1)).astype(np.float32)


def desenfocar(a, sigma):
    """Desenfoque gaussiano aproximado con tres pasadas de promedio móvil (en float)."""
    if sigma < 0.5:
        return a
    r = max(1, int(round(math.sqrt(12 * sigma * sigma / 3 + 1) / 2)))
    for _ in range(3):
        a = caja(caja(a, r, 0), r, 1)
    return a


def luma(img):
    return img[..., 0] * 0.2126 + img[..., 1] * 0.7152 + img[..., 2] * 0.0722


def poligono(puntos, ancho, alto, sobremuestreo=4):
    """Máscara 0–1 con bordes suaves de un polígono."""
    im = Image.new("L", (ancho * sobremuestreo, alto * sobremuestreo), 0)
    ImageDraw.Draw(im).polygon([(x * sobremuestreo, y * sobremuestreo) for x, y in puntos], fill=255)
    return np.asarray(im.resize((ancho, alto), Image.BOX), dtype=np.float32) / 255


def hsv(img):
    mx, mn = img.max(-1), img.min(-1)
    d = mx - mn + 1e-6
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, d / (mx + 1e-6), mx


def mascara_color(img, color):
    h, s, v = hsv(img)
    if color == "naranja":
        return escalon(8, 16, h) * (1 - escalon(44, 54, h)) * escalon(0.4, 0.55, s) * escalon(0.3, 0.45, v)
    if color == "claro":
        return escalon(0.62, 0.78, luma(img)) * (1 - escalon(0.35, 0.5, s))
    sys.exit(f"Color de máscara desconocido: {color}")


def pantalla(base, capa):
    """Mezcla 'trama' (screen): aclara sin quemar."""
    return 1 - (1 - base) * (1 - np.clip(capa, 0, 1))


def zona_de(ef, ancho, alto):
    x0, y0, x1, y1 = ef.get("zona", [0, 0, ancho, alto])
    return max(0, int(x0)), max(0, int(y0)), min(ancho, int(x1)), min(alto, int(y1))


# ---------------------------------------------------------------- extensión

def extender(img, ext):
    arriba, abajo = int(ext.get("arriba", 0)), int(ext.get("abajo", 0))
    color = hex_rgb(ext.get("color", NOCHE))
    img = img.copy()
    partes, fundidos = [], []
    for lado, n in (("arriba", arriba), ("abajo", abajo)):
        if n <= 0:
            partes.append(None)
            continue
        modo = ext.get(f"modo_{lado}", "espejo")
        if modo == "color":
            f = int(ext.get("fundido", 90))
            rampa = escalon(0, 1, np.linspace(0, 1, f, dtype=np.float32))[:, None, None]
            filas = slice(0, f) if lado == "arriba" else slice(img.shape[0] - f, img.shape[0])
            r = rampa if lado == "arriba" else rampa[::-1]
            img[filas] = img[filas] * r + color * (1 - r)
            fundidos.append((filas, r, color))
            partes.append(np.broadcast_to(color, (n, img.shape[1], 3)).copy())
            continue
        if n > img.shape[0]:
            sys.exit("La extensión no puede ser más alta que la foto.")
        borde = img[:n][::-1] if lado == "arriba" else img[-n:][::-1]
        # Distancia a la costura: 0 junto a la foto, 1 en el borde de afuera.
        d = np.linspace(1, 0, n, dtype=np.float32) if lado == "arriba" else np.linspace(0, 1, n, dtype=np.float32)
        niveles = [borde] + [desenfocar(borde, s) for s in (4, 12, 28, 52)]
        pos = d * (len(niveles) - 1)
        i0 = np.floor(pos).astype(int).clip(0, len(niveles) - 2)
        w = (pos - i0)[:, None, None]
        banda = np.empty_like(borde)
        for i in range(len(niveles) - 1):
            filas = i0 == i
            banda[filas] = niveles[i][filas] * (1 - w[filas]) + niveles[i + 1][filas] * w[filas]
        hacia_color = (escalon(0.05, 1.0, d) ** 0.8)[:, None, None]
        banda = banda * (1 - hacia_color) + color * hacia_color
        partes.append(banda)
    lienzo = np.concatenate([p for p in (partes[0], img, partes[1]) if p is not None], axis=0)
    return lienzo, arriba, fundidos


# ---------------------------------------------------------------- efectos

def campo_de_fases(alto, ancho, semilla):
    rng = np.random.default_rng(semilla)
    yy, xx = np.mgrid[0:alto, 0:ancho].astype(np.float32)
    f = np.zeros((alto, ancho), np.float32)
    for _ in range(6):
        ang, lon = rng.uniform(0, math.pi), rng.uniform(45, 130)
        f += np.sin((xx * math.cos(ang) + yy * math.sin(ang)) * 2 * math.pi / lon + rng.uniform(0, 6.3))
    return f * 1.6


class Titilar:
    def __init__(self, ef, img, semilla):
        H, W, _ = img.shape
        self.z = zona_de(ef, W, H)
        x0, y0, x1, y1 = self.z
        sub = img[y0:y1, x0:x1]
        L = luma(sub)
        pico = L - desenfocar(L, 10)
        umbral = float(ef.get("umbral", 0.72))
        self.m = (escalon(umbral - 0.08, umbral + 0.06, L) * escalon(0.03, 0.12, pico))[..., None]
        brillo = sub * self.m
        self.halo = desenfocar(brillo, 2.5) * 0.9 + desenfocar(brillo, 9) * 1.1
        self.fase = campo_de_fases(y1 - y0, x1 - x0, semilla)[..., None]
        self.k = float(ef.get("intensidad", 0.6))
        self.v = float(ef.get("velocidad", 0.8))

    def aplicar(self, f, t):
        x0, y0, x1, y1 = self.z
        s = (0.5 + 0.5 * np.sin(2 * math.pi * self.v * t + self.fase)) ** 2
        sub = f[y0:y1, x0:x1]
        sub = sub * (1 - 0.45 * self.k * self.m * (1 - s))
        f[y0:y1, x0:x1] = pantalla(sub, self.halo * self.k * s)


class Destello:
    def __init__(self, ef, img):
        H, W, _ = img.shape
        self.z = zona_de(ef, W, H)
        x0, y0, x1, y1 = self.z
        sub = img[y0:y1, x0:x1]
        self.m = (mascara_color(sub, ef.get("color", "naranja")) * (0.45 + 0.55 * luma(sub)))[..., None]
        a = math.radians(float(ef.get("angulo", 20)))
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        self.proy = xx * math.cos(a) + yy * math.sin(a)
        self.p0, self.p1 = float(self.proy.min()) - 150, float(self.proy.max()) + 150
        self.ini, self.dur = float(ef.get("inicio", 0.3)), float(ef.get("dur", 1.2))
        self.ancho, self.k = float(ef.get("ancho", 70)), float(ef.get("intensidad", 0.45))
        self.col = hex_rgb(ef.get("tono", "#FFF1DC"))

    def aplicar(self, f, t):
        u = (t - self.ini) / self.dur
        if not 0 <= u <= 1:
            return
        p = self.p0 + (self.p1 - self.p0) * suave(u)
        banda = np.exp(-((self.proy - p) / self.ancho) ** 2)[..., None]
        x0, y0, x1, y1 = self.z
        f[y0:y1, x0:x1] = pantalla(f[y0:y1, x0:x1], banda * self.m * self.k * self.col)


class Resplandor:
    def __init__(self, ef, img):
        H, W, _ = img.shape
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        if ef.get("forma", "elipse") == "linea":
            (ax, ay), (bx, by) = ef["de"], ef["a"]
            vx, vy = bx - ax, by - ay
            u = np.clip(((xx - ax) * vx + (yy - ay) * vy) / (vx * vx + vy * vy), 0, 1)
            d = np.hypot(xx - (ax + u * vx), yy - (ay + u * vy)) / float(ef.get("grosor", 8))
            g = np.exp(-d * d) * escalon(0, 0.15, u) * escalon(0, 0.15, 1 - u)   # puntas suaves
        else:
            cx, cy = ef["centro"]
            rx, ry = ef.get("radio", [300, 300])
            g = np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))
        self.g = (g[..., None] * hex_rgb(ef.get("color", "#FFB866"))).astype(np.float32)
        nz = np.argwhere(g > 0.01)
        (self.y0, self.x0), (self.y1, self.x1) = nz.min(0), nz.max(0) + 1
        self.g = self.g[self.y0:self.y1, self.x0:self.x1]
        self.k = float(ef.get("intensidad", 0.35))
        self.ini, self.sub = float(ef.get("inicio", 0)), float(ef.get("subida", 1.5))
        self.pulso = float(ef.get("pulso", 0.08))

    def aplicar(self, f, t):
        nivel = escalon(self.ini, self.ini + self.sub, t) * (1 + self.pulso * math.sin(2 * math.pi * 0.45 * t))
        if nivel <= 0:
            return
        s = (slice(self.y0, self.y1), slice(self.x0, self.x1))
        f[s] = pantalla(f[s], self.g * self.k * nivel)


class Led:
    def __init__(self, ef, img):
        H, W, _ = img.shape
        self.cx, self.cy = ef["centro"]
        r = float(ef.get("radio", 12))
        R = int(r * 4)
        self.s = (slice(max(0, self.cy - R), min(H, self.cy + R)), slice(max(0, self.cx - R), min(W, self.cx + R)))
        yy, xx = np.mgrid[self.s].astype(np.float32)
        d2 = ((xx - self.cx) ** 2 + (yy - self.cy) ** 2) / (r * r)
        sub = img[self.s]
        L = luma(sub)
        self.nucleo = (np.exp(-d2 / 1.5) * escalon(0.35, 0.7, L))[..., None]
        self.halo = (np.exp(-d2 / 5) * 0.8 + np.exp(-d2 / 1.2) * 0.6)[..., None] * hex_rgb(ef.get("color", "#6FB6FF"))
        self.on, self.k = float(ef.get("encendido", 0.6)), float(ef.get("intensidad", 0.7))

    def aplicar(self, f, t):
        e = t - self.on
        if e < 0 or 0.07 <= e < 0.13:
            nivel = -1.0          # apagado
        elif e < 0.07:
            nivel = 0.6
        else:
            nivel = min(1.0, (e - 0.13) / 0.12) * (0.88 + 0.12 * math.sin(2 * math.pi * 0.7 * e))
        sub = f[self.s]
        if nivel < 0:
            f[self.s] = sub * (1 - 0.7 * self.nucleo)
        else:
            f[self.s] = pantalla(sub, self.halo * self.k * nivel)


class Trazos:
    def __init__(self, ef, img):
        H, W, _ = img.shape
        self.lineas = [np.array(l, dtype=np.float32) for l in ef["lineas"]]
        todos = np.concatenate(self.lineas)
        m = 16
        self.x0, self.y0 = max(0, int(todos[:, 0].min()) - m), max(0, int(todos[:, 1].min()) - m)
        self.x1, self.y1 = min(W, int(todos[:, 0].max()) + m), min(H, int(todos[:, 1].max()) + m)
        self.col = hex_rgb(ef.get("color", "#9CC3FF"))
        self.op, self.gr = float(ef.get("opacidad", 0.2)), float(ef.get("grosor", 2))
        self.ini, self.dur = float(ef.get("inicio", 0.8)), float(ef.get("dur", 2.0))
        self.largos = [np.hypot(*np.diff(l, axis=0).T).sum() for l in self.lineas]

    def aplicar(self, f, t):
        u = (t - self.ini) / self.dur
        if u <= 0:
            return
        ss = 3
        w, h = self.x1 - self.x0, self.y1 - self.y0
        im = Image.new("L", (w * ss, h * ss), 0)
        d = ImageDraw.Draw(im)
        n = len(self.lineas)
        for i, (l, largo) in enumerate(zip(self.lineas, self.largos)):
            # cada línea arranca un poco después que la anterior
            ui = suave(min(1.0, max(0.0, u * 1.6 - i * 0.6 / max(n - 1, 1))))
            if ui <= 0:
                continue
            resta = largo * ui
            pts = [tuple((l[0] - (self.x0, self.y0)) * ss)]
            for a, b in zip(l[:-1], l[1:]):
                seg = float(np.hypot(*(b - a)))
                if resta <= 0:
                    break
                q = a + (b - a) * min(1.0, resta / max(seg, 1e-6))
                pts.append(tuple((q - (self.x0, self.y0)) * ss))
                resta -= seg
            d.line(pts, fill=255, width=int(self.gr * ss), joint="curve")
            r = 3.2 * ss
            for p in (pts[0], pts[-1]) if ui >= 0.999 else (pts[0],):
                d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=255)
        m = np.asarray(im.resize((w, h), Image.BOX), dtype=np.float32)[..., None] / 255
        halo = desenfocar(m, 3) * 0.6
        s = (slice(self.y0, self.y1), slice(self.x0, self.x1))
        f[s] = pantalla(f[s], (m + halo) * self.op * self.col)


class Estela:
    def __init__(self, ef, img):
        H, W, _ = img.shape
        self.z = zona_de(ef, W, H)
        x0, y0, x1, y1 = self.z
        sub = img[y0:y1, x0:x1]
        u = float(ef.get("umbral", 0.55))
        self.m = escalon(u - 0.1, u + 0.1, luma(sub))[..., None] * sub
        self.xx = np.arange(x0, x1, dtype=np.float32)[None, :, None]
        self.ini, self.dur = float(ef.get("inicio", 0.5)), float(ef.get("dur", 2.5))
        self.a, self.b = float(ef.get("desde_x", x1)), float(ef.get("hasta_x", x0))
        self.ancho, self.k = float(ef.get("ancho", 80)), float(ef.get("intensidad", 0.6))

    def aplicar(self, f, t):
        u = (t - self.ini) / self.dur
        if not 0 <= u <= 1:
            return
        p = self.a + (self.b - self.a) * suave(u)
        g = np.exp(-((self.xx - p) / self.ancho) ** 2) * math.sin(math.pi * u)
        x0, y0, x1, y1 = self.z
        f[y0:y1, x0:x1] = pantalla(f[y0:y1, x0:x1], self.m * g * self.k)


def rellenar_hueco(img, desconocido, barrera, niveles=5, iteraciones=120):
    """Rellena 'desconocido' con la solución suave (Laplace) de lo que lo rodea. Los píxeles de
    'barrera' no aportan color (borde reflejante): así el relleno no toma el color de lo que tapa."""
    def resolver(v, U, B, iters):
        conocido = ~(U | B)
        for _ in range(iters):
            p = np.pad(v, ((1, 1), (1, 1), (0, 0)), mode="edge")
            w = np.pad((~B).astype(np.float32), 1, mode="constant")
            suma = (p[:-2, 1:-1] * w[:-2, 1:-1, None] + p[2:, 1:-1] * w[2:, 1:-1, None] +
                    p[1:-1, :-2] * w[1:-1, :-2, None] + p[1:-1, 2:] * w[1:-1, 2:, None])
            cuenta = (w[:-2, 1:-1] + w[2:, 1:-1] + w[1:-1, :-2] + w[1:-1, 2:])[..., None]
            nuevo = suma / np.maximum(cuenta, 1)
            v = np.where(U[..., None], nuevo, v)
        return v, conocido

    def reducir(a, m):
        h, w = a.shape[0] // 2 * 2, a.shape[1] // 2 * 2
        return a[:h:2, :w:2] if m else a[:h, :w].reshape(h // 2, 2, w // 2, 2, -1).mean((1, 3))

    pir = [(img, desconocido, barrera)]
    for _ in range(niveles - 1):
        v, U, B = pir[-1]
        Uc = U[:-1:2, :-1:2] | U[1::2, 1::2] | U[:-1:2, 1::2] | U[1::2, :-1:2]
        Bc = (B[:-1:2, :-1:2] & B[1::2, 1::2]) & ~Uc
        Uc, Bc = Uc[:v.shape[0] // 2, :v.shape[1] // 2], Bc[:v.shape[0] // 2, :v.shape[1] // 2]
        pir.append((reducir(v, False), Uc, Bc))
    v = None
    for nivel in reversed(range(niveles)):
        base, U, B = pir[nivel]
        if v is None:
            v = np.where(U[..., None], base[~(U | B)].mean(0), base)
        else:
            sub = np.repeat(np.repeat(v, 2, 0), 2, 1)
            sub = np.pad(sub, ((0, base.shape[0] - sub.shape[0]), (0, base.shape[1] - sub.shape[1]), (0, 0)),
                         mode="edge")
            v = np.where(U[..., None], sub, base)
        v, _ = resolver(v, U, B, iteraciones * (3 if nivel == niveles - 1 else 1))
    return v


class Deslizar:
    def __init__(self, ef, img):
        H, W, _ = img.shape
        self.dx, self.dy = (float(x) for x in ef.get("desde", [0, 120]))
        self.ini, self.dur = float(ef.get("inicio", 0.4)), float(ef.get("dur", 1.8))
        P = poligono(ef["capa"], W, H)
        F = poligono(ef["frente"], W, H) if ef.get("frente") else np.zeros((H, W), np.float32)
        if ef.get("frente_zona"):
            x0, y0, x1, y1 = (int(v) for v in ef["frente_zona"])
            fz = np.zeros((H, W), np.float32)
            fz[y0:y1, x0:x1] = 1 - mascara_color(img[y0:y1, x0:x1], "claro")
            F = np.maximum(F, fz)
        self.A = (P * (1 - F))[..., None]
        self.F = F[..., None]
        # Hueco: el polígono un poco agrandado, sin lo que queda delante.
        Pg = desenfocar(P, 3.0) > 0.01
        U = Pg & (F < 0.5)
        B = (F >= 0.5) & desenfocar(Pg.astype(np.float32), 25).astype(bool)
        nz = np.argwhere(Pg | B)
        m = 40
        (y0, x0), (y1, x1) = np.maximum(nz.min(0) - m, 0), np.minimum(nz.max(0) + m, (H, W))
        self.s = (slice(y0, y1), slice(x0, x1))
        relleno = img.copy()
        if ef.get("relleno_linea"):
            # Detrás de la parte que se mueve hay dos cosas: arriba de relleno_linea, el fondo (se rellena
            # suave desde los bordes de arriba y de los costados); abajo, otra superficie lisa de
            # relleno_color (por ejemplo, el dorso del sobre) con un filo apenas claro.
            (ax, ay), (bx, by) = ef["relleno_linea"]
            xs = np.arange(W, dtype=np.float32)
            linea = (ay + (by - ay) * (xs - ax) / (bx - ax))[None, :]
            yy = np.arange(H, dtype=np.float32)[:, None]
            debajo = yy >= linea - 1
            relleno[self.s] = rellenar_hueco(img[self.s], (U & ~debajo)[self.s], (B | (U & debajo))[self.s])
            v = escalon(-1.2, 1.2, yy - linea)[..., None]
            filo = np.exp(-((yy - linea - 1) / 1.1) ** 2)[..., None] * 0.28
            interior = hex_rgb(ef.get("relleno_color", NOCHE))
            superficie = interior * (1 - filo) + np.float32([0.62, 0.66, 0.75]) * filo
            relleno = np.where(U[..., None], relleno * (1 - v) + superficie * v, relleno)
        else:
            relleno[self.s] = rellenar_hueco(img[self.s], U[self.s], B[self.s])
        self.relleno = relleno
        self.U = U
        # Capa que se mueve (premultiplicada), recortada a su caja
        ny = np.argwhere(self.A[..., 0] > 0.002)
        (cy0, cx0), (cy1, cx1) = ny.min(0), ny.max(0) + 1
        self.c = (cy0, cx0, cy1, cx1)
        self.capa = np.concatenate([img[cy0:cy1, cx0:cx1] * self.A[cy0:cy1, cx0:cx1], self.A[cy0:cy1, cx0:cx1]], -1)

    def aplicar(self, f, t, original):
        u = suave((t - self.ini) / self.dur) if self.dur > 0 else 1.0
        if u >= 1:
            return
        ox, oy = self.dx * (1 - u), self.dy * (1 - u)
        f[self.U] = self.relleno[self.U]
        cy0, cx0, cy1, cx1 = self.c
        H, W, _ = f.shape
        ix, iy = int(math.floor(ox)), int(math.floor(oy))
        fx, fy = ox - ix, oy - iy
        # desplazamiento con decimales: interpolación bilineal de la capa
        c = self.capa
        c = (c * (1 - fy) + np.pad(c, ((1, 0), (0, 0), (0, 0)))[:-1] * fy)
        c = (c * (1 - fx) + np.pad(c, ((0, 0), (1, 0), (0, 0)))[:, :-1] * fx)
        c = np.pad(c, ((0, 1), (0, 1), (0, 0)))
        y0, x0 = cy0 + iy, cx0 + ix
        y1, x1 = min(H, y0 + c.shape[0]), min(W, x0 + c.shape[1])
        c = c[: y1 - y0, : x1 - x0]
        dst = f[y0:y1, x0:x1]
        f[y0:y1, x0:x1] = dst * (1 - c[..., 3:]) + c[..., :3]
        f[:] = f * (1 - self.F) + original * self.F


# ---------------------------------------------------------------- clip

def interpolar_camara(cam, t, dur):
    a, b = cam["desde"], cam.get("hasta", cam["desde"])
    u = t / dur if dur else 0
    u = suave(u) if cam.get("curva", "suave") == "suave" else min(max(u, 0), 1)
    ancho = a["ancho"] + (b["ancho"] - a["ancho"]) * u
    cx = a["centro"][0] + (b["centro"][0] - a["centro"][0]) * u
    cy = a["centro"][1] + (b["centro"][1] - a["centro"][1]) * u
    return ancho, cx, cy


def preparar(clip, formato):
    img = np.asarray(Image.open(ruta(clip["imagen"])).convert("RGB"), dtype=np.float32) / 255
    H, W, _ = img.shape
    efectos, desliz = [], None
    for i, ef in enumerate(clip.get("efectos", [])):
        t = ef["tipo"]
        if t == "titilar":
            efectos.append(Titilar(ef, img, 11 + i))
        elif t == "destello":
            efectos.append(Destello(ef, img))
        elif t == "resplandor":
            efectos.append(Resplandor(ef, img))
        elif t == "led":
            efectos.append(Led(ef, img))
        elif t == "trazos":
            efectos.append(Trazos(ef, img))
        elif t == "estela":
            efectos.append(Estela(ef, img))
        elif t == "deslizar":
            desliz = Deslizar(ef, img)
        elif t != "desenfocar":
            sys.exit(f"Efecto desconocido: {t}")
    blur = [ef for ef in clip.get("efectos", []) if ef["tipo"] == "desenfocar"]
    ext = clip.get("extension", {})
    lienzo, arriba, fundidos = extender(img, ext)
    # Revisar que la cámara no salga del lienzo
    ow, oh = TAMANOS[formato]
    for k in ("desde", "hasta"):
        c = clip["camara"].get(k)
        if not c:
            continue
        hv = c["ancho"] * oh / ow
        x0, x1 = c["centro"][0] - c["ancho"] / 2, c["centro"][0] + c["ancho"] / 2
        y0, y1 = c["centro"][1] - hv / 2 + arriba, c["centro"][1] + hv / 2 + arriba
        if x0 < -0.5 or x1 > W + 0.5 or y0 < -0.5 or y1 > lienzo.shape[0] + 0.5:
            sys.exit(f"Clip {clip['id']}: la cámara '{k}' sale de la foto (x {x0:.0f}–{x1:.0f} de {W}, "
                     f"y {y0 - arriba:.0f}–{y1 - arriba:.0f} con la foto entre 0 y {H}). Agrandar la extensión "
                     f"o achicar el ancho.")
    return img, efectos, desliz, blur, lienzo, arriba, fundidos


def cuadro(prep, clip, formato, t):
    img, efectos, desliz, blur, lienzo, arriba, fundidos = prep
    H = img.shape[0]
    f = img.copy()
    if desliz:
        desliz.aplicar(f, t, img)
    for e in efectos:
        e.aplicar(f, t)
    for filas, r, color in fundidos:
        f[filas] = f[filas] * r + color * (1 - r)
    L = lienzo.copy()
    L[arriba:arriba + H] = f
    ow, oh = TAMANOS[formato]
    ancho, cx, cy = interpolar_camara(clip["camara"], t, float(clip["dur"]))
    k = ancho / ow
    x0, y0 = cx - ancho / 2, cy + arriba - ancho * oh / ow / 2
    # Encuadre de la cámara, en float para no perder degradés
    salida = np.empty((oh, ow, 3), np.float32)
    for c in range(3):
        canal = Image.fromarray(L[..., c], "F")
        salida[..., c] = np.asarray(canal.transform((ow, oh), Image.AFFINE, (k, 0, x0, 0, k, y0),
                                                    resample=Image.BICUBIC))
    for ef in blur:
        ini, dur = float(ef.get("inicio", 0)), float(ef.get("dur", 0))
        nivel = 1.0 if dur <= 0 else escalon(ini, ini + dur, t)
        if t < ini and dur > 0:
            continue
        if nivel > 0:
            borroso = desenfocar(salida, float(ef.get("radio", 12)) * nivel)
            borroso *= 1 - float(ef.get("oscurecer", 0.3)) * nivel
            salida = borroso
    return np.clip(salida, 0, 1)


def a_bytes(fr, rng):
    # Tramado leve para que los degradés oscuros no se vean en escalones
    return np.clip(fr * 255 + rng.uniform(-0.5, 0.5, fr.shape), 0, 255).astype(np.uint8)


def render_clip(clip, formato, carpeta, previa):
    prep = preparar(clip, formato)
    dur = float(clip["dur"])
    ow, oh = TAMANOS[formato]
    rng = np.random.default_rng(1)
    if previa:
        ts = [0, dur / 3, dur * 2 / 3, dur - 1 / FPS]
        cuadros = [Image.fromarray(a_bytes(cuadro(prep, clip, formato, t), rng)) for t in ts]
        esc = 0.3
        tw, th = int(ow * esc), int(oh * esc)
        hoja = Image.new("RGB", (len(ts) * (tw + 10) + 10, th + 20), (214, 219, 228))
        for i, c in enumerate(cuadros):
            hoja.paste(c.resize((tw, th), Image.LANCZOS), (10 + i * (tw + 10), 10))
        out = carpeta / f"previa-{clip['id']}.jpg"
        hoja.save(out, quality=90)
        return out
    out = carpeta / f"{clip['id']}.mp4"
    n = int(round(dur * FPS))
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{ow}x{oh}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium",
                          "-crf", "14", "-pix_fmt", "yuv420p", "-r", str(FPS), str(out)], stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(a_bytes(cuadro(prep, clip, formato, i / FPS), rng).tobytes())
    p.stdin.close()
    if p.wait() != 0:
        sys.exit(f"FFmpeg falló con el clip {clip['id']}")
    return out


def main():
    ap = argparse.ArgumentParser(description="Anima fotos fijas para usarlas de fondo.")
    ap.add_argument("receta")
    ap.add_argument("--solo", help="id del clip a renderizar")
    ap.add_argument("--previa", action="store_true")
    ap.add_argument("--hilos", type=int, default=3)
    a = ap.parse_args()
    archivo = Path(a.receta).resolve()
    receta = json.loads(archivo.read_text())
    formato = receta.get("formato", "9x16")
    carpeta = archivo.parent / "trabajo" / "fondos"
    carpeta.mkdir(parents=True, exist_ok=True)
    clips = [c for c in receta["clips"] if not a.solo or c["id"] == a.solo]
    if not clips:
        sys.exit("No hay clips con ese id.")
    with cf.ProcessPoolExecutor(max_workers=min(a.hilos, len(clips))) as ex:
        for c, out in zip(clips, ex.map(render_clip, clips, [formato] * len(clips), [carpeta] * len(clips),
                                        [a.previa] * len(clips))):
            print(f"{c['id']}: {out}")


if __name__ == "__main__":
    main()

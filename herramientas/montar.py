#!/usr/bin/env python3
"""Arma un video completo a partir de un montaje (lista de escenas en JSON).

Uso:
  python3 herramientas/montar.py videos/AAAA-MM-DD_tema/montaje.json [--formato 9x16] [--previa] [--anuncio]

  --formato   arma solo ese formato (por defecto, todos los de "formatos" en el montaje)
  --previa    no arma el video: guarda un cuadro de cada escena en trabajo/previa-<formato>.jpg
              para revisar textos y encuadres en segundos
  --hilos N   escenas que se renderizan en paralelo (por defecto 3)
  --anuncio   además arma salida/<nombre>-anuncio-<formato>.mp4 para promocionar en Instagram o
              Facebook: 4/3 más grande (1440x2560 en 9:16, la medida que recomienda Meta para
              anuncios de reels) y con mucha más tasa de bits, para que Meta no lo lea como de
              baja resolución. Pesa más: no es para mandar por WhatsApp.

El montaje describe el video escena por escena. Las rutas son relativas a la raíz del
repositorio. Ejemplo mínimo:

  {
    "nombre": "piloto-robocup-2026",
    "formatos": ["9x16", "16x9"],
    "musica": {"generar": {"bpm": 120, "semilla": 7}},      // o {"archivo": "ruta.wav"} o null
    "escenas": [
      {"id": "gancho", "plantilla": "escena", "dur": 3.5,
       "params": {"imagen": "biblioteca/medios/.../foto.jpg", "titulo": "…"},
       "9x16": {"enfoque": "55% 70%"}},                         // ajustes solo para ese formato
      {"id": "robot", "plantilla": "escena", "dur": 4,
       "video": {"archivo": "biblioteca/medios/.../clip.mp4", "desde": 47.5},
       "params": {"encuadre": "tarjeta", "titulo": "…"}},
      {"id": "cierre", "plantilla": "cierre", "dur": 4.5, "params": {"mensaje": "…"}}
    ],
    "transiciones": [{"despues_de": "robot"}],                 // barrido de marca en ese corte
    "fundidos": [{"despues_de": "gancho", "dur": 0.6}]         // fundido encadenado a la escena siguiente
  }

Fundidos: la escena siguiente empieza "dur" segundos antes de que termine la anterior y se
funden entre sí, así que el video dura la suma de las escenas menos la de los fundidos. El
manual pide corte directo entre tomas: usarlos solo cuando el pedido lo justifica (un video
emotivo o de campaña) y dejarlo anotado en el guion. Dentro de cada escena, que el texto entre
después del fundido y salga antes del siguiente.

Escenas con "video": el clip va debajo de la plantilla. En 9:16 y 1:1 con encuadre=tarjeta,
el clip ocupa la tarjeta (franja 16:9 a lo ancho); si no, ocupa toda la pantalla y la
plantilla se superpone con transparencia. "velocidad" (0.5–2) acelera o ralentiza el clip;
"zoom" (1–1.2: el manual no permite ampliar más de un 120 %) lo acerca y "enfoque" ("x% y%", como en la plantilla escena) elige qué parte se ve.
Cada formato puede tener su propio "video" dentro de su bloque de ajustes ("9x16": {"video": {…}}).
"tapar": [[x, y, ancho, alto], …], en píxeles del clip original, borra esas zonas rellenándolas
con lo que las rodea (FFmpeg delogo): para nombres, direcciones, precios o patentes que no
deben verse. Funciona bien sobre fondos lisos, como pantallas de aplicaciones; sobre caras o
fondos con detalle deja una mancha, y en ese caso conviene elegir otro tramo o encuadre.

Salida: <carpeta del montaje>/salida/<nombre>-<formato>.mp4, más una hoja de contactos y el
control técnico de verificar_video.py. Los intermedios quedan en trabajo/<formato>/.
"""
import argparse
import concurrent.futures as cf
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
TAMANOS = {"16x9": (1920, 1080), "9x16": (1080, 1920), "1x1": (1080, 1080)}
TARJETA_Y = {"9x16": 840, "1x1": 400}   # debe coincidir con plantillas/escena.html
TARJETA_ALTO = 608
FPS = 30
CORTE_TRANSICION = 0.475                 # ver plantillas/transicion.html
# Pico real objetivo de la música. El manual pide como máximo -1 dBTP en el video final, y la
# codificación AAC sube los picos hasta ~0,7 dB: con -1,5 algunos videos salían en -0,7.
TP_OBJETIVO = -2.0


def correr(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        sys.exit(f"Falló: {' '.join(map(str, cmd))[:400]}\n{r.stderr[-2000:]}")
    return r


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


def params_de(escena, formato):
    p = dict(escena.get("params", {}))
    p.update({k: v for k, v in escena.get(formato, {}).items() if k != "video"})
    for k, v in list(p.items()):
        if k == "imagen" and v:
            p[k] = str(ruta(v))
    return p


def render_plantilla(plantilla, out, formato, dur, params, alpha=False, still=None):
    cmd = ["node", str(RAIZ / "herramientas/render_plantilla.cjs"), str(RAIZ / f"plantillas/{plantilla}.html"),
           "--out", str(out), "--formato", formato, "--dur", str(dur)]
    if alpha:
        cmd.append("--alpha")
    if still is not None:
        cmd += ["--still", str(still)]
    cmd += [f"{k}={v}" for k, v in params.items() if v is not None]
    correr(cmd)


def filtro_clip(ancho, alto, video, con_velocidad=True):
    """Escala el clip para cubrir ancho×alto; "zoom" (>1) acerca y "enfoque" ("x% y%") elige qué parte queda."""
    velocidad = float(video.get("velocidad", 1)) if con_velocidad else 1
    zoom = float(video.get("zoom", 1))
    px, py = (float(v.strip().rstrip("%")) / 100 for v in video.get("enfoque", "50% 50%").split())
    zw, zh = int(round(ancho * zoom / 2) * 2), int(round(alto * zoom / 2) * 2)
    # PTS-STARTPTS: después de -ss el primer cuadro del clip no queda en 0 (p. ej. 0,017 s) y el
    # overlay sacaba el primer cuadro sin el clip (en la previa, la tarjeta quedaba vacía).
    vel = f"setpts=(PTS-STARTPTS)/{velocidad}," if velocidad != 1 else "setpts=PTS-STARTPTS,"
    tapar = "".join(f"delogo=x={int(x)}:y={int(y)}:w={int(a)}:h={int(b)}," for x, y, a, b in video.get("tapar", []))
    return (f"{tapar}{vel}scale={zw}:{zh}:force_original_aspect_ratio=increase:flags=lanczos,"
            f"crop={ancho}:{alto}:(iw-{ancho})*{px}:(ih-{alto})*{py},fps={FPS},setsar=1")


def armar_escena(esc, formato, carpeta, previa):
    """Devuelve la ruta del MP4 (o PNG en previa) de una escena."""
    w, h = TAMANOS[formato]
    dur = float(esc["dur"])
    params = params_de(esc, formato)
    plantilla = esc.get("plantilla", "escena")
    base = carpeta / esc["id"]
    video = esc.get("video")
    if video and esc.get(formato, {}).get("video"):
        video = {**video, **esc[formato]["video"]}

    if previa:
        t = esc.get("previa_t", min(dur - 0.6, max(1.2, dur * 0.7)))
        png = base.with_suffix(".png")
        tarjeta = video and params.get("encuadre") == "tarjeta" and formato != "16x9"
        if video and not tarjeta:
            params.setdefault("fondo", "transparente")
        render_plantilla(plantilla, png, formato, dur, params, alpha=bool(video and not tarjeta), still=t)
        if video:
            cuadro = base.with_name(esc["id"] + "-clip.png")
            vel = float(video.get("velocidad", 1))
            desde = float(video.get("desde", 0)) + t * vel
            if tarjeta:
                correr(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(desde), "-i", str(ruta(video["archivo"])),
                        "-i", str(png), "-filter_complex",
                        f"[0:v]{filtro_clip(w, TARJETA_ALTO, video, False)}[c];[1:v][c]overlay=0:{TARJETA_Y[formato]}",
                        "-frames:v", "1", str(cuadro)])
            else:
                correr(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(desde), "-i", str(ruta(video["archivo"])),
                        "-i", str(png), "-filter_complex", f"[0:v]{filtro_clip(w, h, video, False)}[c];[c][1:v]overlay=0:0",
                        "-frames:v", "1", str(cuadro)])
            shutil.move(cuadro, png)
        return png

    mp4 = base.with_suffix(".mp4")
    if not video:
        render_plantilla(plantilla, mp4, formato, dur, params)
        return mp4

    vel = float(video.get("velocidad", 1))
    desde = float(video.get("desde", 0))
    clip = str(ruta(video["archivo"]))
    lectura = ["-ss", str(desde), "-t", str(dur * vel + 0.5), "-i", clip]
    salida = ["-t", str(dur), "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p",
              "-r", str(FPS), str(mp4)]
    if params.get("encuadre") == "tarjeta" and formato != "16x9":
        fondo = base.with_name(esc["id"] + "-fondo.mp4")
        render_plantilla(plantilla, fondo, formato, dur, params)
        correr(["ffmpeg", "-y", "-loglevel", "error", "-i", str(fondo), *lectura, "-filter_complex",
                f"[1:v]{filtro_clip(w, TARJETA_ALTO, video)}[c];[0:v][c]overlay=0:{TARJETA_Y[formato]}:eof_action=repeat[v]",
                "-map", "[v]", *salida])
    else:
        params.setdefault("fondo", "transparente")
        capa = base.with_name(esc["id"] + "-capa.mov")
        render_plantilla(plantilla, capa, formato, dur, params, alpha=True)
        correr(["ffmpeg", "-y", "-loglevel", "error", *lectura, "-i", str(capa), "-filter_complex",
                f"[0:v]{filtro_clip(w, h, video)}[c];[c][1:v]overlay=0:0:eof_action=pass[v]", "-map", "[v]", *salida])
    return mp4


def medir_lufs(wav):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(wav), "-af",
                        f"loudnorm=I=-14:TP={TP_OBJETIVO}:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    txt = r.stderr
    return json.loads(txt[txt.rindex("{"): txt.rindex("}") + 1])


def linea_de_tiempo(montaje):
    """Inicio de cada escena en el video final, momento de cada corte (el medio del fundido, si hay)
    y duración total, teniendo en cuenta los fundidos."""
    escenas = montaje["escenas"]
    fundido = {f["despues_de"]: float(f.get("dur", 0.6)) for f in montaje.get("fundidos", [])}
    inicio, corte, t = {}, {}, 0.0
    for i, e in enumerate(escenas):
        inicio[e["id"]] = t
        if i < len(escenas) - 1:
            d = fundido.get(e["id"], 0.0)
            t += float(e["dur"]) - d
            corte[e["id"]] = t + d / 2
    total = t + float(escenas[-1]["dur"])
    return inicio, corte, total, fundido


def preparar_musica(montaje, total, carpeta):
    m = montaje.get("musica")
    wav = carpeta / "musica.wav"
    if not m:
        correr(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
                "-t", str(total), str(wav)])
        return wav, False
    if m.get("archivo"):
        origen = str(ruta(m["archivo"]))
    else:
        g = m.get("generar", {})
        origen = str(carpeta / "musica-generada.wav")
        escenas = montaje["escenas"]
        inicio, cortes, _, _ = linea_de_tiempo(montaje)
        golpes = [0.0] + [cortes[tr["despues_de"]] for tr in montaje.get("transiciones", [])]
        cmd = [sys.executable, str(RAIZ / "herramientas/musica_provisoria.py"), "--out", origen,
               "--dur", str(total + 1), "--bpm", str(g.get("bpm", 120)), "--semilla", str(g.get("semilla", 1)),
               "--golpes", ",".join(f"{x:g}" for x in golpes)]
        if escenas[-1].get("plantilla") == "cierre":
            cmd += ["--final", f"{inicio[escenas[-1]['id']]:g}"]
        if g.get("estilo"):
            cmd += ["--estilo", g["estilo"]]
        correr(cmd)
    salida_fade = max(0.0, total - 1.8)
    tmp = carpeta / "musica-cortada.wav"
    # Corte en 16 kHz: la energía muy aguda (platillos, ruido) hace que la codificación AAC suba
    # los picos varios dB (una música electrónica pasó de -1,8 a +3,1 dBTP). Lo que está por
    # encima casi no se oye, y el AAC lo recorta igual.
    correr(["ffmpeg", "-y", "-loglevel", "error", "-i", origen, "-t", str(total), "-af",
            f"lowpass=f=16000:poles=2,afade=t=out:st={salida_fade}:d=1.8", "-ar", "48000", "-ac", "2", str(tmp)])
    med = medir_lufs(tmp)
    correr(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-af",
            f"loudnorm=I=-14:TP={TP_OBJETIVO}:LRA=11:linear=true:"
            f"measured_I={med['input_i']}:measured_TP={med['input_tp']}:measured_LRA={med['input_lra']}:"
            f"measured_thresh={med['input_thresh']}:offset={med['target_offset']}",
            "-ar", "48000", str(wav)])
    return wav, True


def armar(montaje, carpeta_montaje, formato, previa, hilos, anuncio=False):
    nombre = montaje["nombre"]
    trabajo = carpeta_montaje / "trabajo" / formato
    trabajo.mkdir(parents=True, exist_ok=True)
    escenas = montaje["escenas"]

    with cf.ThreadPoolExecutor(max_workers=hilos) as ex:
        futuros = [ex.submit(armar_escena, e, formato, trabajo, previa) for e in escenas]
        partes = [f.result() for f in futuros]

    if previa:
        from PIL import Image, ImageDraw, ImageFont
        w, h = TAMANOS[formato]
        esc = 0.25 if formato != "16x9" else 0.2
        tw, th = int(w * esc), int(h * esc)
        cols = 5 if formato != "16x9" else 3
        filas = (len(partes) + cols - 1) // cols
        hoja = Image.new("RGB", (cols * (tw + 12) + 12, filas * (th + 50) + 12), (214, 219, 228))
        fuente = ImageFont.truetype(str(RAIZ / "marca/fuentes/Inter-SemiBold.ttf"), 20)
        d = ImageDraw.Draw(hoja)
        for i, (p, e) in enumerate(zip(partes, escenas)):
            x, y = 12 + (i % cols) * (tw + 12), 12 + (i // cols) * (th + 50)
            hoja.paste(Image.open(p).convert("RGB").resize((tw, th), Image.LANCZOS), (x, y + 34))
            d.text((x, y + 6), f"{i + 1}. {e['id']} ({e['dur']} s)", fill=(20, 33, 61), font=fuente)
        out = carpeta_montaje / "trabajo" / f"previa-{formato}.jpg"
        hoja.save(out, quality=88)
        print(f"Previa: {out}")
        return out

    # Unir las escenas
    unido = trabajo / "unido.mp4"
    _, cortes, total, fundido = linea_de_tiempo(montaje)
    if not fundido:
        lista = trabajo / "lista.txt"
        lista.write_text("".join(f"file '{p}'\n" for p in partes))
        correr(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lista), "-c", "copy",
                str(unido)])
    else:
        entradas_u, filtros_u = [], []
        for i, p in enumerate(partes):
            entradas_u += ["-i", str(p)]
            filtros_u.append(f"[{i}:v]fps={FPS},format=yuv420p,setsar=1,settb=AVTB,setpts=PTS-STARTPTS[s{i}]")
        actual, t = "s0", float(escenas[0]["dur"])
        for i in range(1, len(partes)):
            d = fundido.get(escenas[i - 1]["id"], 0.0)
            if d > 0:
                filtros_u.append(f"[{actual}][s{i}]xfade=transition=fade:duration={d}:offset={t - d:.4f}[c{i}]")
                t += float(escenas[i]["dur"]) - d
            else:
                filtros_u.append(f"[{actual}][s{i}]concat=n=2:v=1:a=0[c{i}]")
                t += float(escenas[i]["dur"])
            actual = f"c{i}"
        correr(["ffmpeg", "-y", "-loglevel", "error", *entradas_u, "-filter_complex", ";".join(filtros_u),
                "-map", f"[{actual}]", "-t", f"{total:.4f}", "-c:v", "libx264", "-preset", "slow", "-crf", "14",
                "-pix_fmt", "yuv420p", "-r", str(FPS), str(unido)])

    # Transiciones de marca en los cortes indicados
    entradas, filtros, ultimo = ["-i", str(unido)], [], "0:v"
    trans = montaje.get("transiciones", [])
    if trans:
        mov = trabajo / "transicion.mov"
        render_plantilla("transicion", mov, formato, 1, {}, alpha=True)
        for i, tr in enumerate(trans):
            corte = cortes[tr["despues_de"]]
            entradas += ["-i", str(mov)]
            filtros.append(f"[{i + 1}:v]setpts=PTS-STARTPTS+{corte - CORTE_TRANSICION}/TB[t{i}]")
            filtros.append(f"[{ultimo}][t{i}]overlay=eof_action=pass[v{i}]")
            ultimo = f"v{i}"
    filtros.append(f"[{ultimo}]format=yuv420p[vf]")

    cadena_final = list(filtros)
    wav, hay_musica = preparar_musica(montaje, total, trabajo)
    entradas += ["-i", str(wav)]
    idx_audio = len(entradas) // 2 - 1

    salida = carpeta_montaje / "salida"
    salida.mkdir(exist_ok=True)
    final = salida / f"{nombre}-{formato}.mp4"
    correr(["ffmpeg", "-y", "-loglevel", "error", *entradas, "-filter_complex", ";".join(filtros),
            "-map", "[vf]", "-map", f"{idx_audio}:a", "-t", str(total),
            "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-profile:v", "high", "-pix_fmt", "yuv420p",
            "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(final)])
    print(f"Video: {final}  ({total:.1f} s{', con música' if hay_musica else ', sin música'})")

    hoja = carpeta_montaje / "trabajo" / f"hoja-{formato}.jpg"
    r = subprocess.run([sys.executable, str(RAIZ / "herramientas/verificar_video.py"), str(final), "--hoja", str(hoja),
                        "--cada", "1"], capture_output=True, text=True)
    print(r.stdout.strip())

    if anuncio:
        # Versión para promocionar: se escala desde la misma cadena (sin pasar por el archivo final)
        # y se codifica una sola vez con mucha tasa de bits.
        w, h = TAMANOS[formato]
        wa, ha = w * 4 // 3, h * 4 // 3
        filtros_a = cadena_final[:-1] + [
            f"[{ultimo}]scale={wa}:{ha}:flags=lanczos+accurate_rnd+full_chroma_int,"
            "unsharp=5:5:0.3:5:5:0,format=yuv420p,setsar=1[vf]"]
        final_a = salida / f"{nombre}-anuncio-{formato}.mp4"

        def codificar_anuncio(tasa):
            correr(["ffmpeg", "-y", "-loglevel", "error", *entradas, "-filter_complex", ";".join(filtros_a),
                    "-map", "[vf]", "-map", f"{idx_audio}:a", "-t", str(total),
                    "-c:v", "libx264", "-preset", "slow", *tasa,
                    "-profile:v", "high", "-level", "5.1", "-pix_fmt", "yuv420p", "-r", str(FPS),
                    "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", str(final_a)])

        codificar_anuncio(["-crf", "12", "-maxrate", "30M", "-bufsize", "60M"])
        # Con placas lisas, CRF 12 ya da la máxima calidad con pocos bits (un video de placas azules
        # salió en 3 Mb/s). Para que ningún control de Meta lo tome por un archivo pobre, en ese caso
        # se vuelve a codificar a 10 Mb/s constantes: con contenido tan simple nunca queda peor.
        tasa = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                               "stream=bit_rate", "-of", "csv=p=0", str(final_a)],
                              capture_output=True, text=True).stdout.strip()
        if tasa.isdigit() and int(tasa) < 8_000_000:
            print(f"Anuncio: {int(tasa) / 1e6:.1f} Mb/s con CRF 12; se codifica a 10 Mb/s constantes")
            codificar_anuncio(["-b:v", "10M", "-minrate", "10M", "-maxrate", "10M", "-bufsize", "10M",
                               "-x264-params", "nal-hrd=cbr"])
        print(f"Anuncio: {final_a}")
        r = subprocess.run([sys.executable, str(RAIZ / "herramientas/verificar_video.py"), str(final_a),
                            "--destino", "anuncio"], capture_output=True, text=True)
        print(r.stdout.strip())
    return final


def main():
    ap = argparse.ArgumentParser(description="Arma un video a partir de un montaje JSON.")
    ap.add_argument("montaje")
    ap.add_argument("--formato", choices=list(TAMANOS))
    ap.add_argument("--previa", action="store_true")
    ap.add_argument("--hilos", type=int, default=3)
    ap.add_argument("--anuncio", action="store_true")
    a = ap.parse_args()
    archivo = Path(a.montaje).resolve()
    montaje = json.loads(archivo.read_text())
    formatos = [a.formato] if a.formato else montaje.get("formatos", ["9x16"])
    ids = [e["id"] for e in montaje["escenas"]]
    if len(ids) != len(set(ids)):
        sys.exit("Hay escenas con el mismo id.")
    for x in montaje.get("transiciones", []) + montaje.get("fundidos", []):
        if x["despues_de"] not in ids[:-1]:
            sys.exit(f"Transición o fundido después de una escena que no existe (o de la última): {x['despues_de']}")
    for e in montaje["escenas"]:
        for k in ("imagen",):
            v = e.get("params", {}).get(k)
            if v and not ruta(v).exists():
                sys.exit(f"Escena {e['id']}: no existe {v}")
        if e.get("video") and not ruta(e["video"]["archivo"]).exists():
            sys.exit(f"Escena {e['id']}: no existe {e['video']['archivo']}")
    for f in formatos:
        armar(montaje, archivo.parent, f, a.previa, a.hilos, a.anuncio)


if __name__ == "__main__":
    main()

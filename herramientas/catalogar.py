#!/usr/bin/env python3
"""Catálogo de la biblioteca de medios del IITA (fotos y videos para armar piezas).

Subcomandos:
  escanear   recorre biblioteca/medios/, mide cada archivo (tamaño, orientación, duración,
             nitidez, brillo, fecha) y genera miniaturas y hojas de contactos en
             biblioteca/miniaturas/. Conserva lo que ya se haya escrito a mano en el catálogo
             (descripción, etiquetas, personas, autorización, momentos, etc.).
  buscar     filtra el catálogo y muestra los archivos que sirven para una pieza.
  resumen    escribe biblioteca/catalogo.md, la vista legible del catálogo.

Ejemplos:
  python3 -I herramientas/catalogar.py escanear
  python3 -I herramientas/catalogar.py buscar --tipo foto --etiqueta robots --orientacion horizontal
  python3 -I herramientas/catalogar.py buscar --texto premiación --publicables
  python3 -I herramientas/catalogar.py resumen

Campos que completa una persona (o el agente archivista después de mirar el archivo):
  descripcion   qué se ve, en una frase
  etiquetas     palabras clave: robots, aula, estudiantes, premiación, evento, exterior…
  personas      "ninguna" | "de espaldas" | "grupo" | "primer plano"
  menores       true | false | null (no se sabe)
  autorizacion  "si" | "no" | "pendiente"   (autorización de imagen de quienes se reconocen)
  destacado     true si es de lo mejor del evento
  momentos      en videos: [{"desde": 70, "hasta": 74, "nota": "robot sube la rampa"}]
  drive_id      id del archivo original en Google Drive
  notas         cualquier otra aclaración (derechos, quién sacó la foto, datos a confirmar)
"""
import argparse
import json
import os
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
BIBLIOTECA = RAIZ / "biblioteca"
# La carpeta de los medios puede estar en otro lado, por ejemplo en Google Drive para computadoras:
# IITA_MEDIOS la indica. En el catálogo las rutas se escriben igual, como biblioteca/medios/…
MEDIOS = Path(os.environ["IITA_MEDIOS"].strip()).expanduser() if os.environ.get("IITA_MEDIOS", "").strip() \
    else BIBLIOTECA / "medios"
MINIATURAS = BIBLIOTECA / "miniaturas"
CATALOGO = BIBLIOTECA / "catalogo.json"

FOTOS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".tif", ".tiff"}
VIDEOS = {".mp4", ".mov", ".m4v", ".mkv", ".avi", ".webm", ".mts"}
MANUALES = {"descripcion": "", "etiquetas": [], "personas": "", "menores": None, "autorizacion": "pendiente",
            "destacado": False, "momentos": [], "drive_id": "", "notas": "", "usado_en": []}


def ruta_para_filtro(p):
    """Ruta escrita para un filtro de FFmpeg: con barras normales y el «:» de la unidad de Windows escapado."""
    return Path(p).as_posix().replace(":", "\\:")


def logica(ruta):
    """Ruta con la que el archivo figura en el catálogo y en los montajes."""
    return "biblioteca/medios/" + ruta.relative_to(MEDIOS).as_posix()


def id_de(ruta):
    rel = ruta.relative_to(MEDIOS).as_posix()
    return re.sub(r"[^a-z0-9]+", "-", rel.lower()).strip("-")


def orientacion(w, h):
    if not w or not h:
        return ""
    r = w / h
    return "horizontal" if r > 1.1 else "vertical" if r < 0.9 else "cuadrada"


def fecha_de_nombre(nombre):
    m = re.search(r"(20\d{2})[-_]?([01]\d)[-_]?([0-3]\d)", nombre)
    if m:
        try:
            return datetime(int(m[1]), int(m[2]), int(m[3])).strftime("%Y-%m-%d")
        except ValueError:
            return ""
    return ""


def medir_imagen(img):
    """Nitidez (varianza del laplaciano, a 1024 px) y brillo medio (0–255)."""
    g = ImageOps.grayscale(img)
    g.thumbnail((1024, 1024))
    a = np.asarray(g, dtype=np.float32)
    lap = 4 * a[1:-1, 1:-1] - a[:-2, 1:-1] - a[2:, 1:-1] - a[1:-1, :-2] - a[1:-1, 2:]
    return round(float(lap.var()), 1), round(float(a.mean()), 1)


def calidad(w, h, nitidez):
    lado = min(w, h)
    if lado >= 1080 and nitidez >= 150:
        return "alta"
    if lado >= 720 and nitidez >= 60:
        return "media"
    return "baja"


def ffprobe(ruta):
    r = subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", str(ruta)],
                       capture_output=True, text=True)
    return json.loads(r.stdout or "{}")


def escanear_foto(ruta, mini):
    with Image.open(ruta) as img:
        exif = img.getexif()
        fecha = ""
        crudo = exif.get_ifd(0x8769).get(36867) or exif.get(306)
        if crudo:
            try:
                fecha = datetime.strptime(str(crudo)[:19], "%Y:%m:%d %H:%M:%S").strftime("%Y-%m-%d")
            except ValueError:
                pass
        img = ImageOps.exif_transpose(img).convert("RGB")
        w, h = img.size
        nitidez, brillo = medir_imagen(img)
        img.thumbnail((480, 480))
        img.save(mini, quality=82)
    return {"ancho": w, "alto": h, "fecha": fecha or fecha_de_nombre(ruta.name), "nitidez": nitidez,
            "brillo": brillo}


def escanear_video(ruta, mini, hoja):
    info = ffprobe(ruta)
    v = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), {})
    w, h = int(v.get("width", 0)), int(v.get("height", 0))
    rot = 0
    for d in v.get("side_data_list", []):
        rot = abs(int(d.get("rotation", 0)))
    rot = rot or abs(int(v.get("tags", {}).get("rotate", 0) or 0))
    if rot in (90, 270):
        w, h = h, w
    dur = float(info.get("format", {}).get("duration", 0) or 0)
    num, _, den = (v.get("avg_frame_rate") or "0/1").partition("/")
    fps = round(float(num) / float(den or 1), 2) if float(den or 1) else 0
    audio = any(s.get("codec_type") == "audio" for s in info.get("streams", []))
    creado = info.get("format", {}).get("tags", {}).get("creation_time", "")[:10]
    # Cuadro del medio para medir y como miniatura
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(dur / 2), "-i", str(ruta), "-frames:v", "1",
                    "-vf", "scale=480:480:force_original_aspect_ratio=decrease", str(mini)], check=False)
    nitidez = brillo = 0.0
    if mini.exists():
        with Image.open(mini) as img:
            nitidez, brillo = medir_imagen(img)
            nitidez = round(nitidez * 2.1, 1)   # la miniatura es chica: compensar para comparar con fotos
    # Hoja de contactos: un cuadro cada tanto, con el tiempo impreso
    paso = max(1.0, dur / 24)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(ruta), "-vf",
                    f"fps=1/{paso:.3f},scale=320:-2,drawtext=text='%{{pts\\:hms}}':x=6:y=6:fontsize=18:"
                    f"fontcolor=white:box=1:boxcolor=black@0.6:fontfile='{ruta_para_filtro(RAIZ / 'marca/fuentes/Inter-SemiBold.ttf')}',"
                    "tile=6x4:padding=4:color=0xd6dbe4", "-frames:v", "1", str(hoja)], check=False)
    return {"ancho": w, "alto": h, "duracion_s": round(dur, 2), "fps": fps, "audio": audio,
            "fecha": fecha_de_nombre(ruta.name) or creado, "nitidez": nitidez, "brillo": brillo,
            "hoja": hoja.relative_to(RAIZ).as_posix() if hoja.exists() else ""}


def cargar():
    if CATALOGO.exists():
        return json.loads(CATALOGO.read_text())
    return {"actualizado": "", "archivos": {}}


def guardar(cat):
    cat["actualizado"] = datetime.now().strftime("%Y-%m-%d %H:%M")
    cat["archivos"] = dict(sorted(cat["archivos"].items()))
    CATALOGO.write_text(json.dumps(cat, ensure_ascii=False, indent=2) + "\n")


def cmd_escanear(a):
    MINIATURAS.mkdir(parents=True, exist_ok=True)
    cat = cargar()
    vistos = set()
    archivos = sorted(p for p in MEDIOS.rglob("*") if p.is_file() and p.suffix.lower() in FOTOS | VIDEOS)
    for ruta in archivos:
        i = id_de(ruta)
        vistos.add(i)
        previo = cat["archivos"].get(i, {})
        st = ruta.stat()
        mini = MINIATURAS / f"{i}.jpg"
        # Las miniaturas no van a git: en una computadora nueva se arman de nuevo, aunque el archivo no haya cambiado.
        if previo and not a.todo and previo.get("bytes") == st.st_size and not previo.get("faltante") and mini.exists():
            continue
        tipo = "foto" if ruta.suffix.lower() in FOTOS else "video"
        try:
            datos = escanear_foto(ruta, mini) if tipo == "foto" else \
                escanear_video(ruta, mini, MINIATURAS / f"{i}-hoja.jpg")
        except Exception as e:  # archivo dañado o formato no soportado
            print(f"  ! {logica(ruta)}: {e}", file=sys.stderr)
            continue
        evento = ruta.relative_to(MEDIOS).parts[0] if len(ruta.relative_to(MEDIOS).parts) > 1 else ""
        # Cámaras con el reloj mal configurado (pasa mucho con GoPro): si la fecha no coincide
        # con el año y mes de la carpeta del evento, se usa la de la carpeta.
        m = re.match(r"(20\d{2})-([01]\d)", evento)
        if m and datos.get("fecha") and abs((int(datos["fecha"][:4]) * 12 + int(datos["fecha"][5:7]))
                                            - (int(m[1]) * 12 + int(m[2]))) > 1:
            datos["fecha_camara"] = datos["fecha"]
            datos["fecha"] = f"{m[1]}-{m[2]}"
        entrada = {**MANUALES, **{k: v for k, v in previo.items() if k in MANUALES}}
        entrada.update({"ruta": logica(ruta), "tipo": tipo, "evento": evento,
                        "bytes": st.st_size, **datos,
                        "orientacion": orientacion(datos["ancho"], datos["alto"]),
                        "calidad": calidad(datos["ancho"], datos["alto"], datos["nitidez"]),
                        "miniatura": mini.relative_to(RAIZ).as_posix()})
        entrada.pop("faltante", None)
        cat["archivos"][i] = entrada
        print(f"  + {entrada['ruta']}  ({tipo}, {entrada['ancho']}x{entrada['alto']}, {entrada['calidad']})")
    for i, e in cat["archivos"].items():
        if i not in vistos and not e.get("faltante"):
            e["faltante"] = True
            print(f"  - falta {e['ruta']} (se conserva en el catálogo con faltante=true)")
    guardar(cat)
    sin_describir = [e["ruta"] for e in cat["archivos"].values() if not e.get("descripcion") and not e.get("faltante")]
    print(f"Catálogo: {len(cat['archivos'])} archivos. Sin descripción: {len(sin_describir)}.")
    for r in sin_describir:
        print(f"  · {r}")


def coincide(e, a):
    if e.get("faltante"):
        return False
    if a.tipo and e["tipo"] != a.tipo:
        return False
    if a.orientacion and e.get("orientacion") != a.orientacion:
        return False
    if a.evento and a.evento.lower() not in e.get("evento", "").lower():
        return False
    if a.publicables and e.get("autorizacion") != "si" and e.get("personas") not in ("ninguna", "de espaldas"):
        return False
    if a.destacados and not e.get("destacado"):
        return False
    orden = ["baja", "media", "alta"]
    if a.min_calidad and orden.index(e.get("calidad", "baja")) < orden.index(a.min_calidad):
        return False
    etiquetas = {t.lower() for t in e.get("etiquetas", [])}
    if a.etiqueta and not all(t.lower() in etiquetas for t in a.etiqueta):
        return False
    if a.texto:
        bolsa = " ".join([e.get("descripcion", ""), e.get("notas", ""), e["ruta"], " ".join(etiquetas),
                          " ".join(m.get("nota", "") for m in e.get("momentos", []))]).lower()
        if a.texto.lower() not in bolsa:
            return False
    return True


def cmd_buscar(a):
    cat = cargar()
    res = [e for e in cat["archivos"].values() if coincide(e, a)]
    if a.json:
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return
    for e in res:
        extra = f"{e['duracion_s']:.0f} s" if e["tipo"] == "video" else e.get("fecha", "")
        print(f"{e['ruta']}\n    {e['tipo']} {e['orientacion']} {e['ancho']}x{e['alto']} · {extra} · calidad "
              f"{e['calidad']} · autorización {e.get('autorizacion')}\n    {e.get('descripcion') or '(sin descripción)'}")
        for m in e.get("momentos", []):
            print(f"      {m['desde']}–{m['hasta']} s: {m.get('nota', '')}")
    print(f"{len(res)} resultado(s).")


def cmd_resumen(a):
    cat = cargar()
    por_evento = {}
    for e in cat["archivos"].values():
        por_evento.setdefault(e.get("evento") or "(sin carpeta de evento)", []).append(e)
    lineas = ["# Catálogo de la biblioteca de medios", "",
              f"Generado por `herramientas/catalogar.py resumen` el {datetime.now():%Y-%m-%d}. "
              "No editar a mano: los datos se editan en `catalogo.json`.", "",
              "Autorización: **si** = se puede publicar; **pendiente** = falta confirmar autorización de imagen; "
              "**no** = no usar.", ""]
    for ev in sorted(por_evento):
        lista = sorted(por_evento[ev], key=lambda x: x["ruta"])
        lineas += [f"## {ev}", "", "| Archivo | Tipo | Formato | Calidad | Autorización | Descripción |",
                   "|---|---|---|---|---|---|"]
        for e in lista:
            nombre = Path(e["ruta"]).name + (" ★" if e.get("destacado") else "") + (" (falta)" if e.get("faltante") else "")
            formato = f"{e['orientacion']} {e['ancho']}×{e['alto']}"
            if e["tipo"] == "video":
                formato += f", {e['duracion_s']:.0f} s"
            desc = e.get("descripcion") or "—"
            if e.get("momentos"):
                desc += " Momentos: " + "; ".join(f"{m['desde']}–{m['hasta']} s {m.get('nota', '')}".strip()
                                                  for m in e["momentos"])
            lineas.append(f"| {nombre} | {e['tipo']} | {formato} | {e['calidad']} | {e.get('autorizacion')} | {desc} |")
        lineas.append("")
    (BIBLIOTECA / "catalogo.md").write_text("\n".join(lineas))
    print(BIBLIOTECA / "catalogo.md")


def main():
    ap = argparse.ArgumentParser(description="Catálogo de la biblioteca de medios del IITA.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    e = sub.add_parser("escanear", help="medir archivos nuevos o cambiados y actualizar el catálogo")
    e.add_argument("--todo", action="store_true", help="volver a medir todos los archivos")
    b = sub.add_parser("buscar", help="filtrar el catálogo")
    b.add_argument("--tipo", choices=["foto", "video"])
    b.add_argument("--orientacion", choices=["horizontal", "vertical", "cuadrada"])
    b.add_argument("--evento")
    b.add_argument("--etiqueta", action="append", help="se puede repetir; deben estar todas")
    b.add_argument("--texto", help="busca en descripción, notas, etiquetas, momentos y ruta")
    b.add_argument("--min-calidad", choices=["baja", "media", "alta"])
    b.add_argument("--publicables", action="store_true",
                   help="solo con autorización 'si' o sin personas reconocibles")
    b.add_argument("--destacados", action="store_true")
    b.add_argument("--json", action="store_true")
    sub.add_parser("resumen", help="escribir biblioteca/catalogo.md")
    a = ap.parse_args()
    {"escanear": cmd_escanear, "buscar": cmd_buscar, "resumen": cmd_resumen}[a.cmd](a)


if __name__ == "__main__":
    main()

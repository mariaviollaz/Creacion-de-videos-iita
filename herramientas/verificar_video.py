"""Control técnico de un video antes de publicarlo.

Uso:
  python3 herramientas/verificar_video.py video.mp4 [--destino youtube|reels|web|anuncio] [--hoja hoja.jpg] [--cada 2]

Mide con ffprobe/FFmpeg y compara contra los estándares del IITA (marca/colores.json):
  - contenedor, códec, resolución y orientación según el destino
  - cuadros por segundo, duración
  - sonoridad integrada (LUFS) y pico real (dBTP)
  - tramos de imagen negra y de silencio largos
Con --hoja guarda una hoja de contactos (un cuadro cada N segundos) para la revisión visual.

Sale con código 1 si hay errores, 0 si solo hay avisos o está todo bien.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

DESTINOS = {
    "youtube": {"tamano": (1920, 1080), "max_dur": None},
    "web": {"tamano": (1920, 1080), "max_dur": None},
    "reels": {"tamano": (1080, 1920), "max_dur": 90},
    # Versión para promocionar en Meta (montar.py --anuncio): 4/3 del tamaño normal y mucha tasa de bits
    "anuncio": {"tamanos": [(1440, 2560), (2560, 1440), (1440, 1440)], "max_dur": None},
}
TASA_MINIMA_ANUNCIO = 8_000_000  # bits por segundo de video
LUFS_OBJETIVO, LUFS_TOLERANCIA, PICO_MAX = -14.0, 1.5, -1.0


def correr(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--destino", choices=DESTINOS, help="si se omite, se deduce de la orientación")
    ap.add_argument("--hoja", help="ruta de la hoja de contactos (jpg/png)")
    ap.add_argument("--cada", type=float, default=2.0, help="segundos entre cuadros de la hoja")
    ap.add_argument("--json", action="store_true", help="imprimir el informe en JSON")
    a = ap.parse_args()

    errores, avisos, datos = [], [], {}
    p = correr(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", a.video])
    if p.returncode:
        sys.exit(f"No se pudo leer el video: {p.stderr.strip()}")
    info = json.loads(p.stdout)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    au = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    dur = float(info["format"].get("duration", 0))
    if not v:
        sys.exit("El archivo no tiene video.")

    w, h = int(v["width"]), int(v["height"])
    num, den = (int(x) for x in v["r_frame_rate"].split("/"))
    fps = num / den if den else 0
    if a.destino:
        destino = a.destino
    elif (w, h) in DESTINOS["anuncio"]["tamanos"]:
        destino = "anuncio"
    else:
        destino = "reels" if h > w else "youtube"
    datos.update(archivo=a.video, destino=destino, duracion_s=round(dur, 2), resolucion=f"{w}x{h}",
                 fps=round(fps, 3), codec_video=v["codec_name"], pix_fmt=v.get("pix_fmt"),
                 codec_audio=au["codec_name"] if au else None)

    if destino == "anuncio":
        if (w, h) not in DESTINOS["anuncio"]["tamanos"]:
            errores.append(f"Resolución {w}x{h}; para anuncio se espera 1440x2560, 2560x1440 o 1440x1440.")
        tasa = int(v.get("bit_rate") or 0)
        if tasa and tasa < TASA_MINIMA_ANUNCIO:
            avisos.append(f"Tasa de video {tasa / 1e6:.1f} Mb/s; para anuncio conviene {TASA_MINIMA_ANUNCIO / 1e6:.0f} o más.")
    else:
        esperado = DESTINOS[destino]["tamano"]
        if (w, h) != esperado:
            errores.append(f"Resolución {w}x{h}; para {destino} se espera {esperado[0]}x{esperado[1]}.")
    if v["codec_name"] != "h264":
        avisos.append(f"Códec de video {v['codec_name']}; para publicar conviene H.264.")
    if v.get("pix_fmt") not in ("yuv420p", "yuvj420p"):
        errores.append(f"Formato de píxel {v.get('pix_fmt')}: usar yuv420p para que se vea en todos lados.")
    if abs(fps - 30) > 0.05 and abs(fps - 25) > 0.05 and abs(fps - 60) > 0.05:
        avisos.append(f"{fps:.2f} cuadros por segundo; el estándar del instituto es 30.")
    md = DESTINOS[destino]["max_dur"]
    if md and dur > md:
        avisos.append(f"Dura {dur:.0f} s; para {destino} conviene no pasar de {md} s.")

    if not au:
        errores.append("No tiene pista de audio (las plataformas la esperan, aunque sea silencio).")
    else:
        r = correr(["ffmpeg", "-hide_banner", "-nostats", "-i", a.video, "-map", "0:a:0",
                    "-af", "ebur128=peak=true", "-f", "null", "-"])
        txt = r.stderr
        mi = re.search(r"Integrated loudness:\s+I:\s+(-?[\d.]+|-inf)", txt)
        mp = re.search(r"True peak:\s+Peak:\s+(-?[\d.]+|-inf)", txt)
        lufs = float(mi.group(1)) if mi and mi.group(1) != "-inf" else None
        pico = float(mp.group(1)) if mp and mp.group(1) != "-inf" else None
        datos.update(lufs_integrado=lufs, pico_real_dbtp=pico)
        if lufs is None or lufs < -60:
            avisos.append("El audio es silencio (¿falta la voz o la música?).")
        else:
            if abs(lufs - LUFS_OBJETIVO) > LUFS_TOLERANCIA:
                errores.append(f"Sonoridad {lufs:.1f} LUFS; objetivo {LUFS_OBJETIVO:.0f} ± {LUFS_TOLERANCIA} "
                               "(normalizar con loudnorm).")
            if pico is not None and pico > PICO_MAX:
                errores.append(f"Pico real {pico:.1f} dBTP; máximo {PICO_MAX} dBTP.")
        s = correr(["ffmpeg", "-hide_banner", "-nostats", "-i", a.video, "-map", "0:a:0",
                    "-af", "silencedetect=noise=-50dB:d=2", "-f", "null", "-"]).stderr
        silencios = re.findall(r"silence_duration:\s*([\d.]+)", s)
        if silencios and lufs is not None and lufs > -60:
            avisos.append(f"{len(silencios)} silencio(s) de más de 2 s.")

    b = correr(["ffmpeg", "-hide_banner", "-nostats", "-i", a.video, "-vf", "blackdetect=d=0.5:pix_th=0.08",
                "-an", "-f", "null", "-"]).stderr
    negros = re.findall(r"black_start:([\d.]+)\s+black_end:([\d.]+)", b)
    if negros:
        avisos.append("Imagen negra en: " + ", ".join(f"{float(i):.1f}–{float(f):.1f} s" for i, f in negros))

    if a.hoja:
        cols = 4 if h <= w else 6
        cuadros = int(dur // a.cada) + 1
        filas = max(1, -(-cuadros // cols))
        # Con barras normales y el «:» de la unidad de Windows (C:) escapado, para el filtro de FFmpeg.
        fuente = (Path(__file__).resolve().parent.parent / "marca/fuentes/Inter-SemiBold.ttf").as_posix().replace(":", "\\:")
        ancho = 480 if h <= w else 240
        r = correr(["ffmpeg", "-y", "-loglevel", "error", "-i", a.video, "-vf",
                    # select (y no fps) para que cada cuadro lleve su tiempo real
                    f"select='isnan(prev_selected_t)+gte(t-prev_selected_t\\,{a.cada}-0.001)',"
                    f"scale={ancho}:-2,drawtext=fontfile='{fuente}':"
                    f"text='%{{pts\\:hms}}':x=8:y=8:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=4,"
                    f"tile={cols}x{filas}:padding=6:margin=6:color=0xC8CCD4", "-frames:v", "1", a.hoja])
        if r.returncode:
            avisos.append("No se pudo generar la hoja de contactos: " + r.stderr.strip()[:200])
        else:
            datos["hoja_de_contactos"] = a.hoja

    datos.update(errores=errores, avisos=avisos, aprobado=not errores)
    if a.json:
        print(json.dumps(datos, ensure_ascii=False, indent=2))
    else:
        print(f"Video: {a.video}")
        for k in ("destino", "duracion_s", "resolucion", "fps", "codec_video", "pix_fmt", "codec_audio",
                  "lufs_integrado", "pico_real_dbtp", "hoja_de_contactos"):
            if k in datos:
                print(f"  {k}: {datos[k]}")
        for e in errores:
            print(f"  ERROR: {e}")
        for x in avisos:
            print(f"  AVISO: {x}")
        print("  RESULTADO: " + ("aprobado" if not errores else "con errores, corregir antes de publicar"))
    sys.exit(1 if errores else 0)


if __name__ == "__main__":
    main()

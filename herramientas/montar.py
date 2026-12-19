#!/usr/bin/env python3
"""Arma un video completo a partir de un montaje (lista de escenas en JSON).

Uso:
  python3 herramientas/montar.py videos/AAAA-MM-DD_tema/montaje.json [--formato 9x16] [--previa]

  --formato   arma solo ese formato (por defecto, todos los de "formatos" en el montaje)
  --previa    no arma el video: guarda un cuadro de cada escena en trabajo/previa-<formato>.jpg
              para revisar textos y encuadres en segundos
  --hilos N   escenas que se renderizan en paralelo (por defecto 3)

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
    "transiciones": [{"despues_de": "robot"}]                  // barrido de marca en ese corte
  }

Escenas con "video": el clip va debajo de la plantilla. En 9:16 y 1:1 con encuadre=tarjeta,
el clip ocupa la tarjeta (franja 16:9 a lo ancho); si no, ocupa toda la pantalla y la
plantilla se superpone con transparencia. "velocidad" (0.5–2) acelera o ralentiza el clip;
"zoom" (1–1.2: el manual no permite ampliar más de un 120 %) lo acerca y "enfoque" ("x% y%", como en la plantilla escena) elige qué parte se ve.
Cada formato puede tener su propio "video" dentro de su bloque de ajustes ("9x16": {"video": {…}}).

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


def ruta(p):
    p = Path(p)
    return p if p.is_absolute() else RAIZ / p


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
    return (f"{vel}scale={zw}:{zh}:force_original_aspect_ratio=increase:flags=lanczos,"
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


def tiempos_de_corte(escenas):
    fin, t = {}, 0.0
    for e in escenas:
        t += float(e["dur"])
        fin[e["id"]] = t
    return fin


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
        cortes = tiempos_de_corte(escenas)
        golpes = [0.0] + [cortes[tr["despues_de"]] for tr in montaje.get("transiciones", [])]
        cmd = [sys.executable, str(RAIZ / "herramientas/musica_provisoria.py"), "--out", origen,
               "--dur", str(total + 1), "--bpm", str(g.get("bpm", 120)), "--semilla", str(g.get("semilla", 1)),
               "--golpes", ",".join(f"{x:g}" for x in golpes)]
        if escenas[-1].get("plantilla") == "cierre":
            cmd += ["--final", f"{total - float(escenas[-1]['dur']):g}"]
        correr(cmd)
    salida_fade = max(0.0, total - 1.8)
    tmp = carpeta / "musica-cortada.wav"
    correr(["ffmpeg", "-y", "-loglevel", "error", "-i", origen, "-t", str(total), "-af",
            f"afade=t=out:st={salida_fade}:d=1.8", "-ar", "48000", "-ac", "2", str(tmp)])
    med = medir_lufs(tmp)
    correr(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-af",
            f"loudnorm=I=-14:TP={TP_OBJETIVO}:LRA=11:linear=true:"
            f"measured_I={med['input_i']}:measured_TP={med['input_tp']}:measured_LRA={med['input_lra']}:"
            f"measured_thresh={med['input_thresh']}:offset={med['target_offset']}",
            "-ar", "48000", str(wav)])
    return wav, True


def armar(montaje, carpeta_montaje, formato, previa, hilos):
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
    lista = trabajo / "lista.txt"
    lista.write_text("".join(f"file '{p}'\n" for p in partes))
    unido = trabajo / "unido.mp4"
    correr(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lista), "-c", "copy",
            str(unido)])
    total = sum(float(e["dur"]) for e in escenas)

    # Transiciones de marca en los cortes indicados
    entradas, filtros, ultimo = ["-i", str(unido)], [], "0:v"
    trans = montaje.get("transiciones", [])
    if trans:
        mov = trabajo / "transicion.mov"
        render_plantilla("transicion", mov, formato, 1, {}, alpha=True)
        inicio = tiempos_de_corte(escenas)
        for i, tr in enumerate(trans):
            corte = inicio[tr["despues_de"]]
            entradas += ["-i", str(mov)]
            filtros.append(f"[{i + 1}:v]setpts=PTS-STARTPTS+{corte - CORTE_TRANSICION}/TB[t{i}]")
            filtros.append(f"[{ultimo}][t{i}]overlay=eof_action=pass[v{i}]")
            ultimo = f"v{i}"
    filtros.append(f"[{ultimo}]format=yuv420p[vf]")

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
    return final


def main():
    ap = argparse.ArgumentParser(description="Arma un video a partir de un montaje JSON.")
    ap.add_argument("montaje")
    ap.add_argument("--formato", choices=list(TAMANOS))
    ap.add_argument("--previa", action="store_true")
    ap.add_argument("--hilos", type=int, default=3)
    a = ap.parse_args()
    archivo = Path(a.montaje).resolve()
    montaje = json.loads(archivo.read_text())
    formatos = [a.formato] if a.formato else montaje.get("formatos", ["9x16"])
    ids = [e["id"] for e in montaje["escenas"]]
    if len(ids) != len(set(ids)):
        sys.exit("Hay escenas con el mismo id.")
    for e in montaje["escenas"]:
        for k in ("imagen",):
            v = e.get("params", {}).get(k)
            if v and not ruta(v).exists():
                sys.exit(f"Escena {e['id']}: no existe {v}")
        if e.get("video") and not ruta(e["video"]["archivo"]).exists():
            sys.exit(f"Escena {e['id']}: no existe {e['video']['archivo']}")
    for f in formatos:
        armar(montaje, archivo.parent, f, a.previa, a.hilos)


if __name__ == "__main__":
    main()

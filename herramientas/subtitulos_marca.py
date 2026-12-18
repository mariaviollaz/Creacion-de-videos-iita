"""Convierte un .srt al estilo de subtítulos del IITA (.ass) para quemarlo con FFmpeg.

Uso:
  python3 herramientas/subtitulos_marca.py entrada.srt salida.ass --formato 16x9|9x16

Después, para quemarlos en el video:
  ffmpeg -i video.mp4 -vf "ass=salida.ass:fontsdir=marca/fuentes" -c:a copy video_sub.mp4

Estilo: Inter SemiBold blanco sobre caja azul noche, centrado abajo, máximo 2 líneas.
El script vuelve a cortar las líneas al largo máximo del formato y avisa si un
subtítulo necesita más de 2 líneas (hay que partirlo en dos subtítulos).
"""
import argparse
import re
import sys
import textwrap
from pathlib import Path

FORMATOS = {
    #        ancho, alto, tamaño, margen inferior, caracteres por línea
    "16x9": (1920, 1080, 50, 64, 42),
    "9x16": (1080, 1920, 58, 560, 28),
    "1x1":  (1080, 1080, 50, 110, 30),
}

ENCABEZADO = """[Script Info]
ScriptType: v4.00+
PlayResX: {w}
PlayResY: {h}
WrapStyle: 2
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: IITA,Inter SemiBold,{fs},&H00FFFFFF,&H00FFFFFF,&H1848220E,&H1848220E,0,0,0,0,100,100,0,0,3,{pad},0,2,{mh},{mh},{mv},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

TIEMPO = re.compile(r"(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)")


def a_ass(h, m, s, ms):
    total_cs = round((int(h) * 3600 + int(m) * 60 + int(s)) * 100 + int(ms.ljust(3, "0")[:3]) / 10)
    hh, resto = divmod(total_cs, 360000)
    mm, resto = divmod(resto, 6000)
    ss, cs = divmod(resto, 100)
    return f"{hh}:{mm:02d}:{ss:02d}.{cs:02d}"


def leer_srt(texto):
    bloques = re.split(r"\n\s*\n", texto.replace("\r\n", "\n").strip())
    for b in bloques:
        lineas = [l for l in b.split("\n") if l.strip()]
        for i, l in enumerate(lineas):
            t = TIEMPO.search(l)
            if t:
                yield t.groups(), " ".join(lineas[i + 1:])
                break


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("srt")
    ap.add_argument("ass")
    ap.add_argument("--formato", default="16x9", choices=FORMATOS)
    a = ap.parse_args()

    w, h, fs, mv, cpl = FORMATOS[a.formato]
    salida = [ENCABEZADO.format(w=w, h=h, fs=fs, pad=round(fs * 0.28), mh=round(w * 0.08), mv=mv)]
    avisos = total = 0
    for total, (t, texto) in enumerate(leer_srt(Path(a.srt).read_text(encoding="utf-8-sig")), 1):
        texto = re.sub(r"<[^>]+>", "", texto).strip()
        lineas = textwrap.wrap(texto, width=cpl, break_long_words=False) or [""]
        if len(lineas) > 2:
            avisos += 1
            print(f"Aviso: el subtítulo {total} ocupa {len(lineas)} líneas; conviene partirlo: «{texto}»", file=sys.stderr)
        ini, fin = a_ass(*t[:4]), a_ass(*t[4:])
        salida.append(f"Dialogue: 0,{ini},{fin},IITA,,0,0,0,," + "\\N".join(lineas) + "\n")
    Path(a.ass).write_text("".join(salida), encoding="utf-8")
    print(f"{a.ass}: {total} subtítulos, formato {a.formato}" + (f", {avisos} avisos" if avisos else ""))


if __name__ == "__main__":
    main()

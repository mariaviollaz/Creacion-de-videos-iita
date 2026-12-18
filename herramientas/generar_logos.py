"""Genera variantes del logo del IITA a partir del PNG original (fondo blanco).

Uso:  python3 herramientas/generar_logos.py marca/logo/iita-logo-original.png marca/logo

Salidas (PNG con transparencia):
  iita-logo-color.png      logo completo, texto azul (para fondos claros)
  iita-logo-negativo.png   logo completo, texto blanco (para fondos oscuros)
  iita-isotipo.png         solo los cuatro cuadros
  cuadros/{azul,verde,naranja,rojo}.png   cada cuadro por separado (para animar)
  texto/{iita-azul,iita-blanco}.png       solo la palabra IITA

Las medidas están calibradas para el original de 447x447 px. Cuando se consiga
el logo en vector (SVG/PDF/AI), conviene reemplazar todo esto por exportaciones
del archivo original.
"""
import sys
from pathlib import Path
from PIL import Image
import numpy as np

src, out = Path(sys.argv[1]), Path(sys.argv[2])
im = np.asarray(Image.open(src).convert("RGB")).astype(float)
H, W, _ = im.shape
if (W, H) != (447, 447):
    sys.exit(f"Se esperaba el original de 447x447 px y llegó {W}x{H}: recalibrar las medidas.")

# Cuadros (x0, y0, x1, y1), inclusive, medidos sobre el original.
SQUARES = {
    "azul":    (75, 16, 215, 155),
    "verde":   (230, 16, 370, 155),
    "naranja": (75, 170, 215, 310),
    "rojo":    (230, 170, 370, 310),
}
TEXT_BOX = (95, 345, 350, 435)
AZUL_TEXTO = np.array([0x16, 0x44, 0x84], float)
BLANCO = np.array([255, 255, 255], float)

alpha = np.zeros((H, W))
for (x0, y0, x1, y1) in SQUARES.values():
    alpha[y0:y1 + 1, x0:x1 + 1] = 1.0

# Texto: cobertura según luminancia entre blanco y el azul del texto.
lum = im @ np.array([0.299, 0.587, 0.114])
lum_txt = AZUL_TEXTO @ np.array([0.299, 0.587, 0.114])
cov = np.clip((255 - lum) / (255 - lum_txt), 0, 1)
tx0, ty0, tx1, ty1 = TEXT_BOX
text_alpha = np.zeros((H, W))
text_alpha[ty0:ty1, tx0:tx1] = cov[ty0:ty1, tx0:tx1]
text_alpha[text_alpha < 0.04] = 0


def compose(text_rgb):
    rgb = im.copy()
    m = text_alpha > 0
    rgb[m] = text_rgb
    a = np.maximum(alpha, text_alpha)
    rgba = np.dstack([rgb, a * 255]).round().clip(0, 255).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA")


def crop(img, box, pad=0):
    x0, y0, x1, y1 = box
    return img.crop((x0 - pad, y0 - pad, x1 + 1 + pad, y1 + 1 + pad))


FULL = (75, 16, 370, 432)
out.mkdir(parents=True, exist_ok=True)
(out / "cuadros").mkdir(exist_ok=True)
(out / "texto").mkdir(exist_ok=True)

color = compose(AZUL_TEXTO)
negativo = compose(BLANCO)
crop(color, FULL, 8).save(out / "iita-logo-color.png")
crop(negativo, FULL, 8).save(out / "iita-logo-negativo.png")
crop(color, (75, 16, 370, 310), 0).save(out / "iita-isotipo.png")
for name, box in SQUARES.items():
    crop(color, box).save(out / "cuadros" / f"{name}.png")

for name, rgb in (("iita-azul", AZUL_TEXTO), ("iita-blanco", BLANCO)):
    t = np.dstack([np.broadcast_to(rgb, (H, W, 3)), text_alpha * 255]).round().astype(np.uint8)
    Image.fromarray(t, "RGBA").crop((tx0, ty0, tx1, ty1)).save(out / "texto" / f"{name}.png")

for p in sorted(out.rglob("*.png")):
    print(p, Image.open(p).size)

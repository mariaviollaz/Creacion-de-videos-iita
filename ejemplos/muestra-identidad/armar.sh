#!/usr/bin/env bash
# Arma una pieza de muestra con la identidad del IITA, para ver todas las piezas juntas
# y como receta de referencia para el agente editor.
#
#   intro → placa con foto → escena con zócalo y subtítulos → transición → escena → cierre
#
# Uso (desde la raíz del repositorio):
#   bash ejemplos/muestra-identidad/armar.sh FOTO.jpg 16x9|9x16 CARPETA_DE_TRABAJO
#
# FOTO es cualquier imagen que haga de "material grabado". En un video real,
# las escenas son los clips del instituto.
set -euo pipefail

FOTO=${1:?Falta la foto}
FORMATO=${2:-16x9}
T=${3:-/tmp/muestra-iita}
mkdir -p "$T"
R="node herramientas/render_plantilla.cjs"
if [ "$FORMATO" = "16x9" ]; then W=1920; H=1080; else W=1080; H=1920; fi
FPS=30

# 1) Piezas de marca
$R plantillas/intro.html      --formato "$FORMATO" --out "$T/intro.mp4" lema="Educación técnica para el futuro"
$R plantillas/placa.html      --formato "$FORMATO" --out "$T/placa.mp4" etiqueta="Jornada abierta" \
   titulo="Laboratorios abiertos a la comunidad" \
   bajada="Vení a conocer los espacios donde se forma la próxima generación técnica." imagen="$FOTO"
$R plantillas/zocalo.html     --formato "$FORMATO" --alpha --dur 5 --out "$T/zocalo.mov" \
   nombre="Nombre Apellido" cargo="Docente · Área de Electrónica"
$R plantillas/transicion.html --formato "$FORMATO" --alpha --out "$T/transicion.mov"
$R plantillas/cierre.html     --formato "$FORMATO" --out "$T/cierre.mp4" \
   redes="@cuenta_del_instituto" web="sitio-del-instituto.edu.ar"

# 2) "Material grabado" de prueba: la foto con un acercamiento lento (en un video real, los clips).
escena() {  # salida duracion espejo(0|1)
  local flip=""; [ "$3" = 1 ] && flip="hflip,"
  ffmpeg -y -loglevel error -loop 1 -i "$FOTO" -t "$2" -vf \
    "${flip}scale=${W}*2:${H}*2:force_original_aspect_ratio=increase,crop=${W}*2:${H}*2,zoompan=z='1+0.0006*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=${FPS},format=yuv420p" \
    -c:v libx264 -crf 16 -preset fast "$1"
}
escena "$T/escena1.mp4" 6 0
escena "$T/escena2.mp4" 4 1

# 3) Subtítulos con el estilo de marca
cat > "$T/escena1.srt" <<'SRT'
1
00:00:00,600 --> 00:00:02,900
En el laboratorio trabajamos con equipos reales.

2
00:00:03,000 --> 00:00:05,600
Así los estudiantes aprenden haciendo, desde el primer año.
SRT
python3 herramientas/subtitulos_marca.py "$T/escena1.srt" "$T/escena1.ass" --formato "$FORMATO"

# 4) Escena 1 + zócalo (entra en 0,5 s) + subtítulos
ffmpeg -y -loglevel error -i "$T/escena1.mp4" -i "$T/zocalo.mov" -filter_complex \
  "[1:v]setpts=PTS-STARTPTS+0.5/TB[z];[0:v][z]overlay=eof_action=pass:format=auto,ass=$T/escena1.ass:fontsdir=marca/fuentes,format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -crf 16 -preset fast "$T/escena1_final.mp4"

# 5) Unir todo. intro→placa con fundido de 0,4 s; transición de marca entre escena1 y escena2.
#    Duraciones: intro 3 · placa 4.5 · escena1 6 · escena2 4 · cierre 4.5
D_INTRO=3; FADE=0.4
CORTE=$(python3 -c "print(3 + 4.5 - 0.4 + 6)")          # inicio de escena2 en la línea de tiempo
T_TRANS=$(python3 -c "print($CORTE - 0.475)")           # la pantalla queda cubierta en 0,475 s
ffmpeg -y -loglevel error \
  -i "$T/intro.mp4" -i "$T/placa.mp4" -i "$T/escena1_final.mp4" -i "$T/escena2.mp4" -i "$T/cierre.mp4" \
  -i "$T/transicion.mov" -f lavfi -i "anullsrc=r=48000:cl=stereo" -filter_complex "
    [0:v]settb=AVTB,fps=$FPS[a];[1:v]settb=AVTB,fps=$FPS[b];
    [a][b]xfade=transition=fade:duration=$FADE:offset=$(python3 -c "print($D_INTRO-$FADE)")[ab];
    [ab][2:v][3:v][4:v]concat=n=4:v=1:a=0[base];
    [5:v]setpts=PTS-STARTPTS+$T_TRANS/TB[tr];
    [base][tr]overlay=eof_action=pass:format=auto,format=yuv420p[v]" \
  -map "[v]" -map 6:a -shortest -c:v libx264 -crf 18 -preset slow -profile:v high -r $FPS \
  -c:a aac -b:a 192k -movflags +faststart "$T/muestra-identidad-$FORMATO.mp4"

echo "Listo: $T/muestra-identidad-$FORMATO.mp4"

# Revisión: piloto RoboCup 2026 (v1)

**Resultado: aprobado como borrador interno. No publicar** hasta resolver los puntos de «Antes de publicar».

## Control técnico (`verificar_video.py`)
| Archivo | Resolución | Códec | Duración | Sonoridad | Pico real | Resultado |
|---|---|---|---|---|---|---|
| `piloto-robocup-2026-9x16.mp4` | 1080×1920, 30 fps | H.264 + AAC | 31,0 s | −14,1 LUFS | −1,3 dBTP | aprobado |
| `piloto-robocup-2026-16x9.mp4` | 1920×1080, 30 fps | H.264 + AAC | 31,0 s | −14,1 LUFS | −1,3 dBTP | aprobado |

## Control de marca (hojas de contactos revisadas a 1 cuadro por segundo)
- [x] Gancho antes de los 2 s: el título entra a los 0,4 s sobre la cancha con los robots.
- [x] Logo presente en todas las escenas; cierre de marca al final.
- [x] Textos dentro de las áreas seguras (9:16: 250 px arriba y 420 px abajo libres).
- [x] Títulos de hasta 6 palabras; etiquetas de 1 a 3; bajadas de hasta 14.
- [x] Colores y tipografías de `marca.css`; franja de 4 colores en títulos y tarjetas.
- [x] Etiquetas naranjas legibles: en 16:9 se reforzó el velo inferior de la plantilla `escena` después de la primera revisión.
- [x] Movimiento de fotos según la sección 6 del manual (acercamiento del 6 %). La primera versión acercaba un 11 % y se corrigió en la plantilla.
- [x] Se entiende sin sonido.
- [ ] Cierre sin redes ni sitio web (faltan los datos).

## Observaciones de calidad
- El clip de Rescue Line viene de WhatsApp (1024×576). En 9:16 se amplía al 121 %, en el límite del manual (sección 11). En 16:9 hay que llevarlo a 1920×1080 (188 %) y se ve blando: **no cumple el manual**. Se acepta solo en este borrador; para publicar, conseguir el original de la cámara.
- En 9:16, las escenas con tarjeta dejan una franja azul abajo; queda debajo de los textos de Instagram, así que no molesta.
- La música es provisoria (generada por `musica_provisoria.py`). Los golpes coinciden con la transición (0:22) y el cierre (0:26,5).

## Antes de publicar
Ver la lista completa en `brief.md`. Lo más importante:
1. Autorización de imagen de todas las personas que se reconocen (hay menores en la delegación).
2. Que el robot del clip de rescate sea del IITA.
3. Qué reconocimiento recibió el equipo en la premiación.
4. Lema, redes y sitio web para el cierre.
5. Música con licencia.

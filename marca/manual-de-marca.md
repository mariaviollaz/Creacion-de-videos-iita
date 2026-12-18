# Manual de marca para video · IITA

Reglas para que todos los videos del instituto se vean de una misma institución, prolijos y profesionales. Lo usan las personas del equipo y los agentes de Claude. Los valores técnicos (colores, tipografías, formatos, audio) también están en [`colores.json`](colores.json) y [`marca.css`](marca.css).

> **Pendiente de confirmar por el instituto:** nombre completo, lema, cuentas de redes, sitio web, trato (vos, tú o usted) y el logo en vector (SVG, PDF o AI). Ver [CLAUDE.md](../CLAUDE.md#datos-pendientes).

---

## 1. El tono

Los videos del IITA tienen que transmitir **seriedad técnica con cercanía**: un instituto que forma en serio y que está abierto a la comunidad.

- **Claro antes que ingenioso.** Una idea por video y una idea por placa.
- **Mostrar antes que decir.** Personas reales, aulas, talleres y laboratorios en uso. Una toma de alguien trabajando vale más que una placa con adjetivos.
- **Datos exactos.** Fechas, requisitos, horarios y nombres salen del brief o de una fuente oficial. Nunca se inventan.
- **Sin estridencias.** Nada de efectos de plantilla (estrellas, giros 3D, glitch, textos que rebotan), stickers ni emojis en pantalla. Tampoco música a todo volumen.

## 2. El logo

Archivos en [`logo/`](logo/):

| Archivo | Cuándo se usa |
|---|---|
| `iita-logo-color.png` | Sobre blanco o fondos claros: intro, cierre, placas claras |
| `iita-logo-negativo.png` | Sobre azul noche o fondos oscuros (texto IITA en blanco) |
| `iita-isotipo.png` | Solo los cuatro cuadros: espacios muy chicos o como firma |
| `cuadros/*.png`, `texto/*.png` | Piezas sueltas para animar la intro |
| `iita-logo-original.png` | El archivo recibido. No usar directo en video |

**Reglas**
- No deformar, rotar, recolorear, ponerle sombra ni borde, ni cambiar el orden de los cuadros.
- Altura mínima en pantalla: **90 px** en 1080p (logo completo) y **48 px** (isotipo).
- Área de respeto: alrededor del logo, dejar libre al menos el ancho de medio cuadro.
- Sobre video, ponerlo solo en intro, cierre, placas y la marca de agua opcional (isotipo arriba a la derecha, 70 px, 85 % de opacidad). No ponerlo encima de caras ni de texto.
- Los PNG se generaron desde un original de 447 px. **Hay que conseguir el logo en vector**: para tomas en primer plano o 4K hace falta más resolución.

## 3. Color

| Nombre | HEX | Rol |
|---|---|---|
| **Azul IITA** | `#1B4384` | Color principal: títulos sobre blanco, nombre en zócalos, fondos institucionales |
| **Verde** | `#0AA736` | Acento |
| **Naranja** | `#F1A744` | Acento: etiquetas sobre fondo oscuro |
| **Rojo** | `#E82E31` | Acento: llamados a la acción, etiquetas sobre blanco |
| Azul noche | `#0E2248` | Fondo oscuro de placas |
| Tinta | `#14213D` | Texto oscuro sobre fondos claros |
| Gris | `#5B6576` | Texto secundario: cargos, bajadas, web |
| Claro | `#F4F6FA` | Fondo claro alternativo |
| Blanco | `#FFFFFF` | Fondo de intro y cierre, texto sobre oscuro |

**Proporción.** Aproximadamente 60 % neutros (blanco o azul noche), 30 % azul IITA y 10 % acentos. Los cuatro colores juntos aparecen **solo** en los elementos de firma (sección 5). Nunca usarlos como cuatro fondos que compiten.

**Contraste del texto** (medido, según WCAG):
- Sobre azul, azul noche o rojo: texto **blanco**.
- Sobre naranja o verde: texto **azul noche**. Nunca blanco sobre naranja (2:1, no se lee).
- Sobre blanco o claro: texto **azul IITA** o **tinta**.

## 4. Tipografía

| Uso | Fuente | Peso | Tamaño en 1080p (horizontal) | Vertical 9:16 |
|---|---|---|---|---|
| Título de placa | Montserrat | ExtraBold 800 | 88–104 px | 86–98 px |
| Etiqueta (sobre el título) | Inter | SemiBold 600, mayúsculas, espaciado 0,18 em | 30 px | 30 px |
| Bajada | Inter | Medium 500 | 36–42 px | 40–42 px |
| Nombre en zócalo | Montserrat | Bold 700 | 46 px | 44 px |
| Cargo en zócalo | Inter | Medium 500 | 30 px | 29 px |
| Subtítulos | Inter | SemiBold 600 | 50 px | 58 px |

Las fuentes están en [`fuentes/`](fuentes/), con licencia libre (SIL OFL) para uso institucional y comercial. Si el instituto ya tiene tipografías oficiales, se reemplazan acá y en `marca.css`.

**Reglas de texto en pantalla**
- Títulos de **hasta 6 palabras** y bajadas de **hasta 14**. Si no entra, el texto va a la locución y no a la pantalla.
- Mayúsculas sostenidas solo en etiquetas cortas.
- Tildes, signos de apertura (¿ ¡) y nombres propios revisados siempre.
- Cada texto queda en pantalla el tiempo suficiente para leerlo dos veces: alrededor de 1 segundo cada 3 palabras, y nunca menos de 2 segundos.

## 5. Elementos de firma

Derivan de los cuatro cuadros del logo. Son lo que hace reconocible un video del IITA aunque no se vea el logo.

1. **Franja IITA.** Cuatro segmentos en el orden azul, verde, naranja, rojo. Va bajo los títulos y al pie del cierre.
2. **Bloque 2×2.** Los cuatro colores en cuadrícula. Va a la izquierda del zócalo.
3. **Mosaico de foto.** Una foto partida en cuatro cuadros, como el logo, que se destapan de cada color. Va en las placas con imagen.
4. **Barrido de cuatro colores.** La transición entre bloques temáticos. **Máximo 2 o 3 por video**; entre tomas de una misma escena se usa corte directo.

## 6. Movimiento

- Una sola curva de animación para toda la marca: `cubic-bezier(0.22, 1, 0.36, 1)` para entrar y `cubic-bezier(0.64, 0, 0.78, 0)` para salir.
- Entradas de 0,4 a 0,7 s, escalonadas de 0,07 a 0,1 s entre elementos.
- Movimiento sobrio: suben 20 a 50 px y aparecen. Un rebote apenas visible (6 %) solo en los cuadros.
- Entre tomas: **corte directo**. Fundido de 0,3 a 0,5 s solo para pasar de una placa a material grabado.
- Fotos fijas: acercamiento lento (de 5 % a 7 % en toda la duración). Nunca fotos quietas por más de 3 s.

## 7. Estructura de un video

| Parte | Duración | Notas |
|---|---|---|
| Gancho | 0–2 s | Lo más interesante primero: una imagen fuerte o una pregunta. En reels, **antes** de la intro o en lugar de ella. |
| Intro (cortina) | 2,5–3 s | Logo que se arma, preferentemente sobre blanco (sobre azul noche el cuadro azul pierde contraste). En reels conviene omitirla y llevar el isotipo chico. |
| Desarrollo | — | Una idea. Zócalo cada vez que aparece alguien hablando por primera vez. |
| Cierre | 4–5 s | Mensaje, franja, redes y web. Siempre. |

Duraciones de referencia: **reels de 20 a 45 s**, **YouTube y web de 60 a 180 s**, **historias de hasta 15 s por pantalla**.

## 8. Formatos y áreas seguras

| Formato | Tamaño | Destino |
|---|---|---|
| Horizontal 16:9 | 1920×1080, 30 fps | YouTube, web, pantallas en eventos |
| Vertical 9:16 | 1080×1920, 30 fps | Reels, TikTok, Shorts, historias |
| Cuadrado 1:1 | 1080×1080, 30 fps | Publicación del feed (opcional) |

**Vertical:** no poner texto ni caras en los **250 px de arriba** ni en los **420 px de abajo**, porque ahí van los botones y el texto de la aplicación. Tampoco en los **60 px de cada costado**. Las plantillas ya respetan estas zonas: el zócalo va a 780 px del borde inferior y los subtítulos a 560 px.

**Horizontal:** dejar un margen del 5 % (96 px a los costados y 54 px arriba y abajo) para el texto.

## 9. Subtítulos

- **Siempre.** La mayoría mira sin sonido.
- Estilo de marca: Inter SemiBold blanco sobre caja azul noche, centrado abajo. Se generan con `herramientas/subtitulos_marca.py`.
- **Máximo 2 líneas**: hasta 42 caracteres por línea en horizontal y 28 en vertical. Si una frase no entra, se parte en dos subtítulos.
- Sincronizados con la voz (±0,2 s). La transcripción automática se revisa a mano, sobre todo nombres, siglas y cifras.
- Además del video con subtítulos quemados, se entrega el `.srt` para YouTube.

## 10. Audio

- Sonoridad integrada **−14 LUFS** y pico real máximo **−1 dBTP** (lo que esperan YouTube, Instagram y TikTok).
- Voz limpia: sin ruido de fondo fuerte ni eco. Si hace falta, se aplican reducción de ruido y compresión suaves.
- Música **con licencia que permita uso institucional y en redes**. Se guarda el comprobante o el enlace de la licencia en la carpeta del video. Bajo la voz, la música queda unos 18 dB por debajo.
- Nada de música popular con derechos: Instagram y YouTube silencian o bloquean el video.

## 11. Imagen

- Grabar en la orientación del destino. Si hay que hacer las dos versiones, grabar horizontal con aire y reencuadrar.
- Luz de frente o de costado y fondo prolijo. Antes de grabar, sacar del cuadro cables, cajas y carteles viejos.
- Cámara estable: trípode o apoyo. En el armado se puede estabilizar, pero no hacer milagros.
- Corrección de color mínima y pareja entre tomas: blancos neutros y piel natural.
- No ampliar más de un 120 % una toma: se pierde nitidez.
- **Personas:** tiene que haber autorización de imagen, sobre todo de menores. Si no se sabe, no se publica la toma.

## 12. Exportación

| | Valor |
|---|---|
| Contenedor y códec | MP4, H.264 High, `yuv420p`, `+faststart` |
| Calidad | CRF 18 (o 12–16 Mb/s en 1080p) |
| Audio | AAC, 48 kHz, estéreo, 192 kb/s |
| Nombres | `AAAA-MM-DD_tema_16x9.mp4`, `AAAA-MM-DD_tema_9x16.mp4`, `AAAA-MM-DD_tema.srt` |

## 13. Control final (antes de publicar)

- [ ] `herramientas/verificar_video.py` sin errores
- [ ] Logo correcto, sin deformar, en intro y/o cierre
- [ ] Colores y tipografías de marca, y ningún elemento ajeno al manual
- [ ] Textos sin errores, con tildes, y datos iguales a los del brief
- [ ] Subtítulos de 2 líneas como máximo, sincronizados y con los nombres bien escritos
- [ ] Nada importante en las áreas inseguras del vertical
- [ ] Audio en −14 LUFS, voz clara y música con licencia registrada
- [ ] Autorización de imagen de las personas que aparecen
- [ ] Placa de cierre con redes y web

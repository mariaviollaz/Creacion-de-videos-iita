# Revisión: curso de verano «IA en acción» (v2, reel 9:16)  ·  21/12/2026
**Resultado:** CAMBIOS REQUERIDOS

Vuelta 1 de 2. Revisé la hoja de contactos `trabajo/revision_9x16.jpg` (1 cuadro por segundo) y cuadros sueltos a resolución completa en los cortes, la transición, el cierre y el primer y el último segundo (`trabajo/rev_*.png`).

## Datos técnicos
| Archivo | Destino | Duración | Resolución | Códec | Sonoridad | Pico real | Resultado |
|---|---|---|---|---|---|---|---|
| `salida/curso-ia-en-accion-9x16.mp4` | reels | 29,5 s | 1080×1920, 30 fps | H.264 High, yuv420p (CRF 18, `+faststart`) · AAC 48 kHz estéreo, 192 kb/s | −14,1 LUFS | −1,3 dBTP | aprobado, sin ERROR |

## Control contra el manual (sección 13)
- [x] `verificar_video.py` sin errores.
- [x] Logo: versión negativa sobre azul noche y a color sobre blanco en el cierre. Sin deformar y con su área de respeto. Mide 112 px en las escenas, 150 px en las placas y 520 px en el cierre: todo por encima del mínimo de 90 px.
- [x] Colores, tipografías (Montserrat 800, Inter 600 y 500) y elementos de firma: franja bajo cada título y bajo las tarjetas, y un solo barrido de cuatro colores (0:19,5). No hay efectos, fuentes ni colores fuera del manual.
- [x] Textos sin errores de ortografía, con tildes y signos de apertura. Títulos de 6 palabras como máximo y bajadas de 14 como máximo. Los datos coinciden con el brief: curso de verano, 1 mes, presencial, primera semana de enero, inscripciones abiertas, WhatsApp 387 544-2676 y ChatGPT, Whisk, Suno y ElevenLabs. No hay ningún `[CONFIRMAR]` en pantalla.
- [x] Subtítulos: **no aplica**, porque el video no tiene locución ni diálogo y todo el texto ya está en pantalla. Por eso no hace falta `.srt`.
- [x] Vertical: los textos van entre y = 270 y y = 1480 y los márgenes laterales son de 80 a 90 px. En los 420 px de abajo solo quedan la franja de pie del cierre (decorativa) y el fondo.
- [x] Gancho antes de los 2 s: el perro aparece desde el cuadro 0 y el título se lee desde los 0,5 s. Dura 29,5 s, dentro del rango de 20 a 45 s para reels.
- [x] Ritmo: las fotos tienen movimiento (acercar o alejar), las placas no quedan quietas más de unos 3 s y no hay cortes sobre voz porque no hay voz.
- [ ] Audio: sonoridad y pico correctos, pero **la música es provisoria y no tiene licencia** (cambio 2).
- [x] Autorización de imagen: la confirmó la persona (autorización de los padres).
- [ ] **El cierre no tiene redes ni web** (cambio 1).
- [x] Coherencia con el guion: están las 7 escenas, con las duraciones del guion (4 + 4 + 4,5 + 3,5 + 3,5 + 5 + 5 s), la transición después de la escena 5 y el cierre de marca.

## Cambios requeridos (bloquean la publicación)
1. [00:24.5–00:29.5] El cierre muestra solo «Inscripciones abiertas» y «WhatsApp 387 544-2676». No tiene redes ni web, y el manual los pide siempre (secciones 7 y 13). El parámetro `redes` se usó para el WhatsApp y `web` quedó vacío. → Dejar `redes: "WhatsApp 387 544-2676"` y completar `web` en `07-cierre` de `montaje.json` con la cuenta y el sitio que confirme la persona. Candidatos del sitio oficial: `@iita_salta` (Instagram), `IITASalta` (Facebook) e `iita.com.ar`. Por ejemplo: `web: "@iita_salta · iita.com.ar"`. Después, volver a renderizar con `montar.py` y mirar el cuadro de las 0:27. (responsable: editor; el dato lo confirma la persona)
2. [00:00–00:29.5] La música es provisoria (`musica_provisoria.py`) y no hay comprobante de licencia en la carpeta (manual, sección 10). Ya se sabía, pero sigue bloqueando la publicación. → Reemplazarla por un tema con licencia para uso institucional y en redes, dejarla en −14 LUFS y −1 dBTP o menos, y guardar el comprobante o el enlace de la licencia en la carpeta del video (por ejemplo, `licencia-musica.txt`). Conviene conservar los acentos en 0:19,5 (barrido) y 0:24,5 (cierre). (responsable: editor)

Después de los dos cambios, volver a correr `verificar_video.py` y pasar a la segunda revisión.

## Sugerencias (no bloquean)
- [00:00–00:08] Además de la baja calidad, que ya se conoce, en las tarjetas de los clips de IA se ven restos de la grabación de pantalla:
  - el borde negro del monitor arriba de la tarjeta entre 0:00 y 0:01,8;
  - el borde oscuro del monitor a la derecha, en diagonal, entre 0:04 y 0:08;
  - los íconos del reproductor (volumen, pantalla completa y menú) abajo a la derecha entre 0:04 y 0:08, y hacia 0:03,5;
  - el moiré de la pantalla en la almohada del gatito.

  La ampliación real es de alrededor del 153 % (848 px llevados a 1296 px por el `zoom` 1,2), por encima del 120 % que permite el manual (sección 11). La mejor solución es pedirles a los alumnos que descarguen los videos originales desde Whisk, en vez de grabar la pantalla: así se resuelven el borde, los íconos, el moiré y la nitidez de una vez. Si no se puede, en `02-gatito` probar un `enfoque` cerca de `"30% 15%"` para sacar el borde y los íconos de la derecha y de abajo, y mirar el cuadro antes de seguir. (editor)
- [00:16.0–00:19.5] El título se corta como «Qué pedirle a / la IA y cómo» y deja la «a» colgando al final de la línea. Queda mejor «Qué pedirle / a la IA y cómo». (motion)
- [00:19.5–00:24.5] En «1 mes. Empieza la primera semana de enero.» conviene escribir «Un mes.»: los números del uno al diez van en letras y es mejor no empezar una oración con una cifra. (guionista)
- Nombre del archivo: el manual (sección 12) pide `2026-12-21_curso-ia-en-accion_9x16.mp4` y `montar.py` genera `curso-ia-en-accion-9x16.mp4`. Renombrarlo al subirlo a la carpeta compartida. (editor)
- Música: si se quiere usar una canción que hicieron los alumnos con Suno (le daría coherencia al video), primero verificar que se generó con un plan que permita el uso comercial o institucional y guardar el comprobante. Las canciones del plan gratuito no lo permiten.
- Para resolver en la plantilla `escena`, no en este video: el logo lleva `drop-shadow` y el manual (sección 2) prohíbe ponerle sombra. Además, sobre fotos y video el manual prevé solo el isotipo arriba a la derecha (70 px, 85 %), y la plantilla pone el logo completo arriba a la izquierda. Sobre fondo oscuro la sombra casi no se ve, pero conviene sacarla o anotar la excepción en el manual. (motion)

## Para validar con una persona
- **Fotos de las escenas 4 y 5.** Confirmar que son del curso de verano «IA en acción». En `135093.jpg` (0:12,5–0:16, «Ellos hicieron todo») las pantallas muestran pixel art, una moneda amarilla, y no las herramientas del curso. En `135102.jpg` (0:16–0:19,5, «Uso responsable») la proyección es «Bitwise Operations», de procesamiento de imágenes, y los alumnos parecen más grandes que los de la escena 4. Si alguna es de otro curso, como pasó con `135097.jpg`, hay que reemplazarla por una foto del curso para no mostrar otra cosa bajo esos títulos.
- **Cuenta y web del cierre** (cambio 1): cuál de `@iita_salta`, `IITASalta` e `iita.com.ar` va en pantalla. Cuando se confirme, actualizar también CLAUDE.md, el manual y `app/contexto/instituto.md`.
- **Edades**: siguen en `[CONFIRMAR]` en el brief. No están en pantalla, así que no bloquean, pero es lo primero que van a preguntar las familias. Si se confirman, pueden ir en la bajada de la escena 6 (sin pasar de 14 palabras) o en el texto de la publicación.
- **Fecha de publicación**: sigue en `[CONFIRMAR]` en el brief. Tiene que salir antes de la primera semana de enero para que sirva para inscribir.
- **Aprobación final** de la persona: está pendiente en el guion.

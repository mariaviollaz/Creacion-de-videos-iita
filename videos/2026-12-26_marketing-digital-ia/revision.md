# Revisión: Curso de Marketing Digital + IA (v1, reel 9:16 y versión de anuncio)  ·  27/12/2026
**Resultado:** CAMBIOS REQUERIDOS

Vuelta 1 de 2. La persona aprobó el guion el 27/12/2026. Corrí `verificar_video.py` en los dos archivos, con una hoja de 1 cuadro por segundo para cada uno: `trabajo/revision_9x16.jpg` y `trabajo/revision_anuncio-9x16.jpg`. Además saqué cuadros a resolución completa en `trabajo/rev/`:
- el primer y el último cuadro;
- cada corte, cuadro por cuadro, desde 0,5 s antes hasta 0,6 s después (`corte_*.jpg`);
- el barrido;
- cada clip en todo su tramo, cada 0,1 s, recortado a la tarjeta, a la vista previa del anuncio y al teléfono (`meta_*`, `web_*`, `gads_der.jpg`), comparado con los clips originales;
- la versión de anuncio al 100 % y al 300 % (`z_anuncio_*`).

También medí cuánto se lee cada texto, los tramos en que la imagen queda quieta y la sonoridad momento a momento.

## Datos técnicos
| Archivo | Destino | Duración | Resolución | Códec | Sonoridad | Pico real | Resultado |
|---|---|---|---|---|---|---|---|
| `salida/2026-12-26_marketing-digital-ia-9x16.mp4` | reels | 39,6 s (1188 cuadros) | 1080×1920, 30 fps | H.264 High 5.0, yuv420p, CRF 18 (~0,74 Mb/s, por las placas lisas), `+faststart` · AAC LC 48 kHz estéreo, ~209 kb/s | −14,0 LUFS (LRA 1,0) | −1,4 dBTP | aprobado, sin ERROR ni AVISO |
| `salida/2026-12-26_marketing-digital-ia-anuncio-9x16.mp4` | anuncio | 39,6 s (1188 cuadros) | 1440×2560, 30 fps | H.264 High 5.1, yuv420p, 10,0 Mb/s constantes, `+faststart` · AAC LC 48 kHz estéreo, ~272 kb/s · 50,8 MB | −14,0 LUFS | −1,9 dBTP | aprobado, sin ERROR ni AVISO |

- **Audio**: la música entra desde el cuadro 0, tiene un golpe en el barrido (11,3 s) y el acorde final en 35,4 s. Se funde hasta −31 LUFS momentáneos al final. No hay silencios ni cortes bruscos.
- **Nitidez del anuncio**: la versión de anuncio es la misma imagen escalada a 4/3 con un enfoque suave. Al 100 % y al 300 %, los títulos, el rótulo, los horarios y el WhatsApp se ven limpios, sin halos ni bloques. Las ventanas con las grabaciones se ven blandas (ampliación del 204 % y del 170 %), como ya avisa el guion.

## Control contra el manual (sección 13)
- [x] `verificar_video.py` sin errores en los dos archivos.
- [x] **Logo**: siempre los PNG oficiales, sin deformar.
  - Negativo de 112 px sobre azul en las escenas 1, 3 y 5, con unos 48 px de aire hasta el texto (medio cuadro son unos 19 px).
  - Negativo de 150 px sobre azul noche en la placa del reconocimiento.
  - A color, de unos 355 px, sobre blanco en el cierre.
  - No se ven los logos de Google Ads ni de Meta.
- [x] **Colores, tipografías y firma**: azul noche, azul IITA, naranja en etiquetas y barras, franja bajo los títulos, al pie de las tarjetas y del cierre, y un barrido. Montserrat e Inter. Hay desvíos de plantilla sin anotar (sugerencia 7).
- [x] **Textos**: revisé las 9 pantallas letra por letra contra el brief y el guion.
  - Coinciden el título, la frase de impacto, las tres herramientas, «3 meses (12 clases)», «Presencial · Sede Centro», los dos horarios, los tres diferenciales y la frase del reconocimiento.
  - Tildes y voseo: «Potenciá», «Pedí», «información», «están», «Miércoles», «prácticas», «Páginas». «inscribite» es llana terminada en vocal y va sin tilde. «100 %» lleva el espacio.
  - No hay precio ni ningún `[CONFIRMAR]` en pantalla. Pero el WhatsApp sigue sin confirmar para este curso (ver «Pendientes»).
- [x] **Subtítulos**: no aplica. No hay locución, así que no hace falta `.srt`.
- [x] **Vertical**:
  - El texto va de y ≈ 270 (logo) a y ≈ 1494 (franja de la tarjeta), con 80 px o más a los costados.
  - En los 420 px de abajo solo están el fondo y la franja de pie del cierre.
  - El rótulo «Imagen ilustrativa» queda en y 782–826.
- [x] **Gancho y duración**: el panel con las cifras y el gráfico se ve desde el cuadro 0, y «MARKETING DIGITAL + IA» se lee desde 0,5 s. El video dura 39,6 s, dentro del rango de 20 a 45 s para reels.
- [ ] **Ritmo y lectura**:
  - El título de la escena 3 se lee menos de 2 s (cambio 1).
  - Hay dos pantallas vacías de más de medio segundo, y los horarios van a 3,6 palabras por segundo (cambio 2).
  - Las placas quedan quietas más de 3 s (sugerencia 3).
- [ ] **Cierre**: tiene el mensaje, la franja y el WhatsApp, pero no tiene redes ni web (cambio 4).
- [ ] **Audio**: la sonoridad y el pico están bien, pero la música es provisoria y no hay comprobante de licencia (pendiente ya conocido).
- [x] **Personas**: no aparece ninguna. El tramo de Nutreando con la foto de una mujer (0–2,9 s del clip) no se usa.
- [x] **Coherencia con el guion**: están las 9 escenas con sus duraciones (2,7 + 5,9 + 2,7 + 4,2 + 3,2 + 5,4 + 4,8 + 6,5 + 4,2 = 39,6 s), el barrido en 11,3 s y todas las piezas: 3 escenas en tarjeta con el rótulo, 2 frases, 3 destacados y el cierre.

### Tiempos de lectura
Medidos cuadro a cuadro. La ventana va desde que entra el primer texto hasta que empieza a salir, como en el guion.

| Pantalla | Palabras | Ventana | Ritmo | Texto completo legible |
|---|---|---|---|---|
| 1 «Nuevo curso» / «MARKETING DIGITAL + IA» | 6 | 0,15–2,2 s | 2,9 p/s | título: 0,5–2,6 s (2,1 s) |
| 2 «Potenciá tu negocio…» | 15 | 2,8–7,9 s | 2,9 p/s | 2,85–8,4 s |
| 3 «Campañas en Instagram y Facebook» | 5 | 8,8–10,85 s | — | **9,1–10,85 s (1,75 s)**: el barrido lo tapa desde 10,85 s |
| 4 Herramientas de IA | 9 | 11,85–14,9 s | 2,9 p/s | «OpenAI Codex»: 13,1–15,05 s (1,95 s) |
| 5 «Páginas web y landing pages con IA» | 7 | 15,7–18,2 s | 2,8 p/s | 16,0–18,6 s (2,6 s) |
| 6 Diferenciales | 14 | 18,8–23,5 s | 3,0 p/s | — |
| 7 Reconocimiento | 12 | 24,5–28,2 s | 3,2 p/s | título: 24,55–28,65 s |
| 8 Horarios | 21 | 29,0–34,8 s | **3,6 p/s** | nota: 30,6–34,9 s |
| 9 Cierre | ~10 | 35,75–39,0 s | 3,1 p/s | WhatsApp: 36,3–39,15 s |

### Lo que debía quedar tapado
Lo revisé en todo el tramo de cada clip, cada 0,1 s, y cuadro por cuadro en las entradas.
- **Escena 1 (Google Ads, 0–2,7 s): bien.**
  - No se ven el logo, el nombre de la campaña ni la barra de arriba. De esa barra quedan solo los bordes de abajo de dos campos, cortados e ilegibles.
  - De la tarjeta del anuncio, en el borde derecho, se ven «Curso de», el distintivo «Anuncio» y las letras «ww», iguales en toda la escena. **No se lee la dirección** (sugerencia 4).
- **Escena 3 (Meta Ads, 8,6–11,3 s): bien.**
  - No se ven el logo de Meta ni el selector de la cuenta.
  - El nombre de la cuenta y el texto del anuncio quedan tapados en todo el tramo, también cuando el carrusel se desliza (10,3–10,9 s). No hay importes.
  - La mancha del nombre se nota apenas como un rectángulo un poco más gris arriba de la publicación (al 100 % en el anuncio). En el teléfono no llama la atención.
  - Se ven los íconos de Facebook e Instagram en las pestañas, como dice el guion (ver «Para validar»).
- **Escena 5 (sitio, 15,5–18,7 s): mal en los primeros 5 cuadros** (cambio 3). Desde 15,67 s quedan bien: la barra de direcciones muestra una mancha que se lee como dirección borrosa, y no hay precios ni «Queda 1 unidad».
- **Rótulo «Imagen ilustrativa»**: está en las tres escenas. Entra unos 0,3 s después que el clip (sugerencia 1).

### Pantallas vacías entre escenas
Cada plantilla saca sus textos antes del corte, y la siguiente los hace entrar después. Medido cuadro por cuadro:
- **Huecos cortos**, de 0,1 a 0,2 s, que no molestan: 2,67–2,83 s, 8,47–8,57 s, 11,67–11,87 s (después del barrido), 15,33–15,47 s, 18,67–18,83 s y 35,2–35,47 s.
- **Huecos largos** (cambio 2):
  - **23,85–24,5 s**: las tarjetas ya se fueron y durante unos 0,65 s solo aparece el logo, tenue.
  - **28,75–29,35 s**: durante unos 0,6 s no hay nada más que la etiqueta chica «DOS OPCIONES DE HORARIO».

## Cambios requeridos (bloquean la publicación)
1. [00:08.6–00:11.3] **El título de la escena 3 se lee menos de 2 s.**
   - Qué pasa: «Campañas en Instagram y Facebook» se lee entero desde 9,1 s, y el barrido lo empieza a tapar a 10,85 s: son unos 1,75 s. El manual pide nunca menos de 2 s (sección 4). El guion calculó la escena sin contar que el barrido entra 0,475 s antes del corte.
   - Qué hacer, sin cambiar la duración del video ni la posición del barrido (11,3 s, sobre el golpe):
     - En `02-frase`: `"dur": 5.367` y `"sale": "no"`. El texto queda hasta el corte, y la frase se lee de 2,8 a 8,07 s (5,3 s, 2,8 palabras por segundo).
     - En `03-campanas`: `"dur": 3.233` y, en `video`, `"velocidad": 0.55`. El clip termina a los 7,93 s de `meta-ads-ecohogar.mp4`. **No pasar de 8,0 s**: a los 8,05 s el clip original cambia a un panel con «$ 208.149» y nombres de campañas.
     - El corte pasa de 8,6 a 8,07 s, que también cae sobre un tiempo de la música (15 tiempos, a 0,03 s). Desde 11,3 s queda todo igual. El título se va a leer unos 2,3 s.
   - Si se prefiere no tocar la escena 2: solo `03-campanas` con `"dur": 3.233` y `"velocidad": 0.55`. El video pasa a 40,1 s y todo lo que sigue se corre exactamente un tiempo de música.
   - Después: mirar cuadro por cuadro 8,0–8,1 s y 10,7–10,9 s. (responsable: editor)
2. [00:23.5–00:24.5], [00:28.6–00:29.4] y [00:28.9–00:35.4] **Pantallas vacías y horarios con poco tiempo de lectura.**
   - Qué pasa:
     - Entre la escena 6 y la 7, y entre la 7 y la 8, la pantalla queda sin nada para leer más de medio segundo (ver «Pantallas vacías»). Sobre un corte al pulso de la música, se lee como un tropiezo.
     - Además, los horarios tienen 21 palabras en 5,8 s (3,6 por segundo), y son el dato que el brief pide que «se vea con claridad». El guion los calculó a 3,2.
   - Qué hacer: en `montaje.json`, que los textos queden hasta el corte y que lo siguiente entre enseguida. Las dos plantillas aceptan `sale: "no"`.
     - `06-diferenciales`: `"sale": "no"`.
     - `07-google`: `"entra": 0` y `"sale": "no"`.
     - `08-horarios`: `"entra": 0` y `"sale": "no"`.
   - Resultado esperado:
     - Los dos huecos quedan en unos 0,15 s, como en los demás cortes.
     - Los horarios se leen 6,5 s (3,2 por segundo), el reconocimiento 4,5 s (2,7) y los diferenciales 5,3 s (2,8).
     - La duración no cambia.
   - Después: mirar cuadro por cuadro 23,9–24,5 s, 28,8–29,4 s y 35,3–35,5 s. (responsable: editor)
3. [00:15.50–00:15.65] **Escena 5: en los primeros 5 cuadros las zonas tapadas quedan corridas.**
   - Qué pasa: en `trabajo/clips/sitio-telefono.mp4` el teléfono todavía se desliza a la izquierda cuando empieza el tramo (9,35 s): está 32 px corrido y llega a su lugar recién a 9,6 s. Las zonas de `tapar` son fijas, así que en esos cuadros:
     - se lee «…com» al final de la barra de direcciones;
     - debajo de los productos asoman restos rojos de «Queda 1 unidad»;
     - las dos manchas grises sobresalen a la izquierda, sobre el borde del teléfono;
     - se ve una franja oscura del fondo original pegada al borde izquierdo.

     Ver `trabajo/rev/web_entrada_cuadros.png` y `trabajo/rev/z_web_entrada_tapado.png`. Pasa igual en la versión de anuncio, y contradice la nota del guion que da por revisado que no se leen los nombres ni los precios.
   - Qué hacer: en `05-web`, `"desde": 9.6` y `"velocidad": 0.72`. Así el tramo termina en 11,90 s del clip, como ahora (el clip dura 12,0 s), y la escena sigue durando 3,2 s.
   - Después: mirar 15,50–15,70 s cuadro por cuadro y confirmar que ni la barra ni los precios muestran nada. (responsable: editor)
4. [00:35.4–00:39.6] **El cierre no tiene redes ni web.**
   - Qué pasa: el manual las pide siempre (secciones 7 y 13). El parámetro `web` se usó para «Presencial · Sede Centro». Es la misma decisión pendiente que en «IA en acción», «Proyecto Otto» y «Navidad».
   - Qué hacer: cuando la persona lo confirme, sumar la cuenta y el sitio en `09-cierre`. Por ejemplo, `"web": "Presencial · Sede Centro · @iita_salta · iita.com.ar"`, y dejar `redes` con el WhatsApp.
   - Después: volver a renderizar y mirar el cuadro de 37,5 s. Si `web` pasa a dos renglones, entra: el bloque termina en y ≈ 1310. (responsable: editor; el dato lo confirma la persona)

Los cambios 1, 2 y 3 se hacen en un solo render (`montar.py … --anuncio`). El 4 depende de la persona. Después hay que volver a correr `verificar_video.py` en los dos archivos y pasar a la vuelta 2.

## Pendientes ya conocidos (no son hallazgos nuevos, pero mientras sigan abiertos el video no se publica)
- **WhatsApp del cierre**: +54 9 387 544-2676 está en pantalla, pero sigue en `[CONFIRMAR]` para este curso en el brief y en el guion. Es un dato sin confirmar, así que no se puede aprobar hasta que la persona lo confirme.
- **Música provisoria** (`generar`, 112 BPM), sin comprobante de licencia en la carpeta (manual, sección 10).
  - Al cambiarla, guardar el comprobante en `licencia-musica.txt`, dejarla en −14 LUFS y −1 dBTP o menos, y revisar que el golpe siga cayendo en 11,3 s.
  - Si cambia el tempo, revisar los cortes, también los de los cambios 1 y 2.
- **Originales en alta resolución**:
  - Los clips quedan ampliados al 153 % (escenas 1 y 3) y al 127 % (escena 5). En el anuncio, al 204 % y al 170 %.
  - Está anotado como excepción y no se puede corregir con estas copias de WhatsApp.
- **EcoHogar Salta y Nutreando / Ana Ardiles**: si existen, y si hay permiso. Hoy sus nombres van tapados.
- **Reconocimiento de Google Argentina**: nombre, año o constancia, aunque en pantalla vaya sin esos datos.
- **Logos de terceros**: falta la confirmación de la persona (ver «Para validar»).
- **Fecha de publicación** y **aprobación final** de la persona.

## Sugerencias (no bloquean)
1. **Rótulo desde el primer cuadro**, en [00:00.0–00:00.4], [00:08.6–00:08.9] y [00:15.5–00:15.8].
   - Qué pasa: el rótulo «Imagen ilustrativa» entra 0,2 s después de la escena, con un fundido de 0,5 s. Durante unos 0,3 s cada recreación se ve sin el aviso.
   - Qué hacer: en `plantillas/escena.html`, que `.aviso` entre sin demora o ya visible. Es un cambio general para todos los videos, no para este, y hay que documentarlo. (motion)
2. **«OpenAI Codex»** se lee 1,95 s (13,1–15,05 s). Con `"sale": "no"` en `04-ia` gana medio segundo y el corte a la escena 5 pasa a ser directo. (editor)
3. **Placas quietas más de 3 s**: 4,2–8,3 s (4,1 s), 20,0–23,5 s (3,5 s), 25,4–28,6 s (3,2 s) y 30,8–34,8 s (4,0 s).
   - Con el cambio 2 duran un poco más, pero a cambio se leen mejor.
   - Si se quiere resolver para todos los videos: un movimiento muy lento del brillo o de la trama del fondo en `frase` y `destacados`, del 2 al 3 % en toda la escena. (motion)
4. **Borde de la tarjeta del anuncio en Google Ads** [00:00.0–00:02.7]: para que no queden «Curso de» y «ww» cortados en el borde derecho, sumar `"tapar": [[658, 358, 50, 95]]` (píxeles del clip original) en `01-gancho`. Queda la tarjeta en blanco. (editor)
5. **Horarios**: la hora va en el texto chico (38 px) y el día en el grande (62 px). Si se quiere que la hora se vea más, una opción es `"items": "Lunes · 15:00 a 17:30 h|Miércoles · 19:00 a 21:30 h"`, sin detalles (pasa los 20 caracteres que recomienda la plantilla: mirar que no se parta en dos renglones). Es cuestión de gusto: el dato hoy se lee bien. (editor)
6. **Portada del reel**: sirven los cuadros que propone el guion: 1,5 s con el título entero, o 14,0 s con las tres herramientas.
7. **Desvíos de las plantillas que no están anotados en el guion**:
   - `destacados`: etiqueta de 32 px con espaciado de 0,22 em (el manual pide 30 px y 0,18 em), y tarjetas que entran con desenfoque.
   - `frase`: título en Montserrat 700 a 76 px (el manual pide ExtraBold 800, de 86 a 98 px en vertical), y textos que entran con desenfoque.
   - Qué hacer: anotarlos en «Decisiones y excepciones al manual», como se hizo en Navidad, o ajustar las plantillas. (guionista o motion)
8. **Nombre del archivo** (sección 12): al subirlo a la carpeta compartida, renombrarlo a `2026-12-26_marketing-digital-ia_9x16.mp4`, y el de anuncio, a `2026-12-26_marketing-digital-ia_anuncio_9x16.mp4`. (editor)

## Para validar con una persona
- **Defectos propios de las recreaciones con IA que se notan.** La persona aceptó los clips como imagen ilustrativa, pero conviene que vea estos tres, porque el público del curso usa estas herramientas:
  - **Escena 3, dos punteros a la vez** casi toda la escena (8,8–10,85 s): uno va a «Secuencia» y el otro queda sobre la foto o la flecha del carrusel.
  - **Escena 5, un puntero de computadora enorme** sobre la pantalla del teléfono (16,7–18,6 s).
  - **Palabras que no existen** y que se leen en el formulario de Meta, como «Presupación veaanundes» o «Froaelo aniencio». En la versión de anuncio se leen más.

  No se arreglan con `tapar`, porque los punteros se mueven. Tampoco hay otro tramo limpio en el clip de Meta: de 0 a 2 s y desde 8,05 s muestra importes y nombres de campañas. Si a la persona le molestan, el guion ya tiene las alternativas en `frase`, con el mismo id y la misma duración.
- **Íconos de Facebook e Instagram** en las pestañas de la vista previa (8,6–10,85 s): forman parte de la pantalla recreada. El brief deja en `[CONFIRMAR]` que no vayan logos de terceros.
- **Etiqueta de IA de Meta**: al promocionarlo, ver si corresponde activar la información de contenido hecho con IA. El rótulo en pantalla ya lo dice, y el texto de la publicación también («Imágenes ilustrativas generadas con IA»).
- **Límite de 40 s**: el guion habla de «30–40 s pedidos», pero el brief no lo registra. Si no es firme, se puede usar la alternativa del cambio 1 (40,1 s), o sumar la pantalla de «otros contenidos» (unos 43 s; el manual admite hasta 45). Si es firme, anotarlo en el brief.
- **Reconocimiento de Google Argentina**: en un anuncio pago, conviene tener la constancia a mano antes de promocionarlo, por si Meta o algún cliente la piden.

---

# Revisión: Curso de Marketing Digital + IA (v2, reel 9:16 y versión de anuncio) · vuelta 2  ·  27/12/2026
**Resultado:** CAMBIOS REQUERIDOS

Vuelta 2 de 2. Volví a correr `verificar_video.py` en los dos archivos; las hojas `trabajo/revision_9x16.jpg` y `trabajo/revision_anuncio-9x16.jpg` ahora son las de la v2. Saqué cuadros propios en `trabajo/rev2/`:
- cada corte que cambió, cuadro por cuadro (`corte_*.jpg`);
- la salida de la escena 3 y el barrido (`esc3_salida.jpg`);
- la vista previa de Meta en todo el tramo nuevo (`meta_prev_tramo.jpg`);
- el teléfono, cuadro por cuadro en la entrada y cada 0,2 s en toda la escena (`web_*`, `z_web_entrada_tapado.png`);
- la versión de anuncio en esos mismos momentos (`anuncio_control.png`).

También detecté cada corte por diferencia entre cuadros y los comparé con los golpes de la música, que medí en el audio del video.

**Lo que se resolvió desde la vuelta 1**
- **Cambio 1, resuelto.**
  - «Campañas en Instagram y Facebook» se lee entero, con la tilde de la ñ, desde 8,55 s. A 8,45 s la primera línea todavía está entrando.
  - Sigue entero hasta 10,83 s, y el barrido lo tapa desde 10,87 s: son unos 2,3 s.
  - El clip de Meta no llega al cambio de pantalla del original (8,05 s): en lo que se ve de la tarjeta entre 10,9 y 11,1 s sigue el carrusel.
  - La frase de la escena 2 queda hasta el corte (8,0 s): se lee 5,3 s.
- **Cambio 2, resuelto.**
  - Las tarjetas de la escena 6 siguen enteras hasta el último cuadro (24,07 s), y el reconocimiento hasta 28,87 s.
  - Después de cada corte hay unos 0,07 s de fondo solo. Entre 24,1 y 24,45 s se ve el logo, y entre 28,9 y 29,3 s solo la etiqueta chica, antes de que llegue «Lunes». Antes eran 0,65 y 0,6 s sin nada, y ahora queda como en los demás cortes.
  - Los horarios siguen enteros hasta 35,37 s.
- **Cambio 3, resuelto.**
  - El teléfono está quieto desde el primer cuadro de la escena (15,50 s).
  - No se lee nada en la barra de direcciones ni quedan restos rojos de «Queda 1 unidad». Lo medí cuadro por cuadro en los dos archivos: cero píxeles rojos en la zona de los precios en toda la escena.
  - Las manchas no sobresalen y no se ve la franja del fondo original.
  - El clip se sigue moviendo hasta el corte (18,67 s), sin quedarse sin material.
- **No se rompió otra cosa.**
  - Los cortes caen en los mismos cuadros en los dos archivos: 2,700, 8,067, 15,5, 18,7, 24,1, 28,9 y 35,4 s.
  - El corte nuevo (8,067 s) cae 0,026 s después del golpe de la música de 8,04 s. Los demás quedan a menos de 0,055 s de un golpe, como en la v1.
  - El barrido sigue en 11,3 s, sobre el golpe de 11,25 s.
  - La duración no cambió.
  - Los nombres, la dirección y los precios siguen tapados en todo el tramo de los tres clips.

## Datos técnicos
| Archivo | Destino | Duración | Resolución | Códec | Sonoridad | Pico real | Resultado |
|---|---|---|---|---|---|---|---|
| `salida/2026-12-26_marketing-digital-ia-9x16.mp4` (v2) | reels | 39,6 s (1188 cuadros) | 1080×1920, 30 fps | H.264 High, yuv420p, CRF 18 (~0,67 Mb/s), `+faststart` · AAC LC 48 kHz estéreo, ~209 kb/s | −14,0 LUFS | −1,4 dBTP | aprobado, sin ERROR ni AVISO |
| `salida/2026-12-26_marketing-digital-ia-anuncio-9x16.mp4` (v2) | anuncio | 39,6 s (1188 cuadros) | 1440×2560, 30 fps | H.264 High 5.1, yuv420p, 10,0 Mb/s constantes, `+faststart` · AAC LC 48 kHz estéreo, ~272 kb/s · 50,8 MB | −14,0 LUFS | −1,9 dBTP | aprobado, sin ERROR ni AVISO |

### Tiempos de lectura (v2)
| Pantalla | Palabras | Ventana | Ritmo |
|---|---|---|---|
| 1 «Nuevo curso» / «MARKETING DIGITAL + IA» | 6 | 0,15–2,2 s | 2,9 p/s (sin cambios) |
| 2 «Potenciá tu negocio…» | 15 | 2,8–8,07 s | 2,8 p/s |
| 3 «Campañas en Instagram y Facebook» | 5 | entero 8,55–10,85 s | 2,3 s en pantalla |
| 4 Herramientas de IA | 9 | 11,85–14,9 s | 2,9 p/s; «OpenAI Codex» 1,95 s (sin cambios, sugerencia 2) |
| 5 «Páginas web y landing pages con IA» | 7 | 15,7–18,2 s | 2,8 p/s (sin cambios) |
| 6 Diferenciales | 14 | 18,8–24,1 s | 2,6 p/s |
| 7 Reconocimiento | 12 | 24,4–28,9 s | 2,7 p/s |
| 8 Horarios | 21 | 28,9–35,4 s | 3,2 p/s |
| 9 Cierre | ~10 | 35,75–39,0 s | 3,1 p/s (sin cambios) |

## Control contra el manual (sección 13)
- [x] `verificar_video.py` sin errores en los dos archivos.
- [x] Logo, colores, tipografías, textos, zonas seguras, gancho y duración: sin cambios desde la v1.
- [x] **Ritmo y lectura**: todos los textos se leen 2 s o más y a unas 3 palabras por segundo o menos. Las placas quedan más tiempo quietas (sugerencia 3, actualizada).
- [ ] **Cierre sin redes ni web** (cambio 4).
- [ ] **Audio**: música provisoria sin licencia (pendiente ya conocido).
- [x] **Coherencia con el guion**: están las 9 escenas y el barrido. Las duraciones nuevas suman 39,6 s: 2,7 + 5,367 + 3,233 + 4,2 + 3,2 + 5,4 + 4,8 + 6,5 + 4,2. Conviene pasarlas al guion (sugerencia 9).

## Cambios requeridos (bloquean la publicación)
4. [00:35.4–00:39.6] **El cierre no tiene redes ni web.** Sigue igual que en la vuelta 1 y depende de la persona. (responsable: editor; el dato lo confirma la persona)

No queda ningún cambio que pueda hacer el equipo sin la persona. Como es la segunda y última vuelta, según el flujo lo que sigue abierto lo decide ella.

## Pendientes ya conocidos (no son hallazgos nuevos, pero mientras sigan abiertos el video no se publica)
Siguen igual que en la vuelta 1:
- **WhatsApp del cierre** sin confirmar para este curso. Es un dato en pantalla, así que bloquea la aprobación.
- **Música** provisoria, sin comprobante de licencia.
- **Originales** en alta resolución.
- **EcoHogar Salta y Nutreando**: si existen, y si hay permiso.
- **Constancia** del reconocimiento de Google Argentina.
- **Logos de terceros**: confirmación de la persona.
- **Fecha de publicación** y **aprobación final**.

## Sugerencias (no bloquean)
Siguen valiendo las sugerencias 1, 2 y 4 a 8 de la vuelta 1. Cambian estas:
3. **Placas quietas** (actualizada). Con los textos hasta el corte, las placas quedan más tiempo quietas:
   - 4,2–8,07 s (3,9 s);
   - 20,0–24,1 s (4,1 s);
   - 25,3–28,9 s (3,6 s);
   - 30,7–35,4 s (4,7 s), la más larga, en los horarios.

   Es el costo de que se lean bien. Si se quiere resolver para todos los videos, la propuesta es la misma: un movimiento muy lento del fondo en `frase` y `destacados`. (motion)
9. **Guion al día**: anotar en «Escenas» y en «Ritmo» las duraciones nuevas de las escenas 2 y 3 (5,367 y 3,233 s) y los tramos nuevos de los clips de las escenas 3 y 5: 6,15–7,93 s a 0,55× y 9,6–11,9 s a 0,72×. Corregir también la nota «Revisado en el borrador», que daba por bueno el tramo anterior del teléfono. (guionista)

## Para validar con una persona
Lo mismo que en la vuelta 1:
- redes y web del cierre (cambio 4) y el WhatsApp;
- los dos punteros de la escena 3 (ahora 8,3–10,85 s), el puntero enorme de la escena 5 (16,5–18,67 s) y las palabras inventadas del formulario de Meta;
- los íconos de Facebook e Instagram;
- la etiqueta de IA de Meta;
- el límite de 40 s;
- la constancia del reconocimiento.

---

# Revisión: Curso de Marketing Digital + IA (v2, vuelta 1: fotos del aula, herramientas de marketing y modalidad presencial)  ·  27/12/2026
**Resultado:** CAMBIOS REQUERIDOS

Una aclaración: la sección de arriba que dice «v2 · vuelta 2» es la segunda vuelta de la **v1**. Esta es la primera revisión de la v2 (pedido de la persona del 27/12/2026, 45,0 s).

Corrí `verificar_video.py` en los dos archivos, con 1 cuadro por segundo. Las hojas `trabajo/revision_9x16.jpg` y `trabajo/revision_anuncio-9x16.jpg` ahora son las de la v2. Guardé los cuadros propios en `trabajo/rev-v2/`:
- cada corte nuevo y el barrido, cuadro por cuadro (`corte_*.png`, `barrido_esc4.png`);
- el primer y el último cuadro de cada foto (`esc7_*`, `esc9_*`) y el docente de la escena 9 a lo largo del acercamiento (`docente_borde.png`);
- el anuncio al 100 % al final de las dos fotos (`anuncio_esc*_final_100.png`);
- las placas nuevas a resolución completa (`rev_*.png`);
- las personas que se ven más jóvenes, ampliadas desde el original (`personas_*.png`).

También medí la escala real de las fotos, que se muevan en cada cuadro, los tramos quietos, los cortes y su distancia a los golpes de la música (la música del video coincide con `trabajo/9x16/musica.wav` con 0 ms de desfase, y el generador pone los bombos en múltiplos exactos de 0,536 s).

## Datos técnicos
| Archivo | Destino | Duración | Resolución | Códec | Sonoridad | Pico real | Resultado |
|---|---|---|---|---|---|---|---|
| `salida/2026-12-26_marketing-digital-ia-9x16.mp4` | reels | 45,0 s (1350 cuadros) | 1080×1920, 30 fps | H.264 High 5.0, yuv420p, ~0,91 Mb/s, `+faststart` · AAC LC 48 kHz estéreo, ~208 kb/s · 6,4 MB | −14,0 LUFS (LRA 1,4) | −1,7 dBTP | aprobado, sin ERROR ni AVISO |
| `salida/2026-12-26_marketing-digital-ia-anuncio-9x16.mp4` | anuncio | 45,0 s (1350 cuadros) | 1440×2560, 30 fps | H.264 High 5.1, yuv420p, 10,0 Mb/s constantes, `+faststart` · AAC LC 48 kHz estéreo, ~272 kb/s · 57,7 MB | −14,0 LUFS (LRA 1,5) | −1,9 dBTP | aprobado, sin ERROR ni AVISO |

Los dos archivos tienen los mismos cortes, en los mismos cuadros. La hoja del anuncio es igual a la del reel.

## Lo que se pidió mirar
- **Control técnico**: sin errores en los dos archivos. La duración de 45,0 s es el máximo del manual para reels.
- **Plantilla `destacados`**: la grilla funciona.
  - Escena 4: las cuatro tarjetas miden 211 px, la altura de la de «Google SEO» con su detalle, y el texto va centrado.
  - Escena 8: las dos tarjetas miden 216 px. Escena 10: 210 px. Escena 5: 148 px.
  - Ningún otro montaje usa `destacados`, así que el cambio no afecta a otros videos.
- **Ortografía**: revisé letra por letra las pantallas nuevas y las que cambiaron. Coinciden con el brief y están bien:
  - «MARKETING DIGITAL»: «Google Ads», «Google Analytics», «Google SEO» / «Posicionamiento en buscadores», «YouTube Ads».
  - «INTELIGENCIA ARTIFICIAL»: «Claude Code», «Google Antigravity», «OpenAI Codex».
  - «Modalidad presencial» / «Sede Centro».
  - «Clases 100 % prácticas» / «Con campañas reales» y «Asesoramiento personalizado».
  - «Reconocido por Google Argentina» / «por el uso de herramientas de marketing digital.».
  - «Clases grabadas» no aparece en ningún cuadro ni en el montaje.
- **Zonas seguras**:
  - Los textos y el logo van entre y 270 y la franja de la tarjeta (y ≈ 1494). Las tarjetas de la escena 4 ocupan de y 385 a 1366, y las de la 5, de 600 a 1155. En los 420 px de abajo no hay nada. Los textos quedan a 80 px de los costados.
  - Las fotos, como los clips, van de borde a borde: hay caras dentro de los 60 px de los costados (el alumno de rojo en la escena 7, a la izquierda, y el docente en la 9, a la derecha). Es como vienen las fotos. Con el cambio 1, la cara del docente queda en x ≈ 990–1065.
- **Fotos**:
  - **Escala**:
    - En el reel, de 86 a 91 % del original: las fotos se achican y se ven nítidas.
    - En el anuncio, de 115 a 122 %. Pasan apenas el 120 % en el último ~0,8 s de la escena 7 (desde ~25,5 s) y el último ~1 s de la 9 (desde ~33,3 s). Al 100 % se ven tan blandas como el original de 1280 px, con un halo leve del enfoque, pero no pixeladas (sugerencia 4).
  - **Acercamiento**: de 1,02 a 1,08 (+5,9 %) en toda la escena, como pide el manual. La imagen cambia en cada cuadro, sin saltos ni cuadros repetidos.
  - **Encuadre de la escena 7: lo doy por bueno.** Las caras quedan enteras, el docente también. En el último segundo el borde corta la nuca del alumno de rojo (izquierda) y el codo del docente (derecha), y la diapositiva se lee «Marketing digita». Viene así en la foto.
  - **Encuadre de la escena 9: el acercamiento le corta la cabeza al docente** (cambio 1).
  - **Personas**: hay alumnos que se ven muy jóvenes (ver «Para validar»).
- **Cortes y música**: los cortes nuevos caen sobre un tiempo de la música.

  | Corte | Tiempo de la música | Diferencia |
  |---|---|---|
  | 16,067 s | 30 | −0,004 s |
  | 19,833 s | 37 | +0,012 s |
  | 23,033 s | 43 | −0,003 s |
  | 26,267 s | 49 | +0,017 s |
  | 30,000 s | 56 | 0,000 s |
  | 34,300 s | 64 | +0,014 s |
  | 40,700 s | 76 | −0,014 s |

  El acorde final arranca en 40,7 s, junto con el cierre, y el barrido sigue sobre el golpe de 11,3 s.
- **Ritmo**:
  - Las placas nuevas quedan quietas menos de 3 s: la 5 de 17,9 a 19,83 s y la 8 de 27,47 a 30,0 s.
  - Siguen los dos tramos quietos ya conocidos: 4,17–8,07 s (3,9 s) y 36,1–40,7 s (4,6 s).
  - Las fotos se mueven todo el tiempo.

### Tiempos de lectura (v2)
Medidos cuadro a cuadro, desde que entra el primer texto hasta que empieza a salir (o hasta el corte, si la placa no saca el texto).

| Pantalla | Palabras | Ventana | Ritmo | Lo último que entra | |
|---|---|---|---|---|---|
| 4 «Marketing digital» | 13 | 11,83–16,07 s (4,2 s) | 3,1 p/s | «YouTube Ads» entera 13,4–16,07 s (2,7 s); «Posicionamiento en buscadores» 12,97–16,07 s (3,1 s) | bien |
| 5 «Inteligencia artificial» | 8 | 16,1–19,83 s (3,7 s) | 2,1 p/s | «OpenAI Codex» 17,3–19,83 s (2,5 s) | bien |
| 6 «Páginas web y landing pages con IA» | 7 | 20,05–22,8 s | 2,6 p/s | — | sin cambios |
| 7 «Modalidad presencial» / «Sede Centro» | 4 | 23,25–26,1 s | 1,4 p/s | título entero 23,43–26,1 s (2,7 s) | bien |
| 8 Diferenciales | 8 | 26,43–30,0 s (3,6 s) | 2,2 p/s | «Asesoramiento personalizado» 26,85–30,0 s (3,15 s) | bien |
| 9 Reconocimiento | 12 | 30,22–33,8 s según la plantilla (3,6 s); se ve entero hasta ~34,1 s | **3,1–3,35 p/s** | bajada entera 30,75–34,1 s (3,35 s) | cambio 2 |
| 10 Horarios | 21 | 34,33–40,7 s (6,4 s) | 3,3 p/s (en la v1: 6,5 s, 3,2) | «Miércoles» 35,2–40,7 s (5,5 s); nota 35,8–40,7 s (4,9 s) | sugerencia 1 |
| 11 Cierre | ~10 | 41,1–44,5 s | 2,9 p/s | WhatsApp 41,5–44,5 s | bien |

### Pantallas vacías entre escenas
- **Huecos cortos que no molestan**:
  - 11,77–12,2 s: después del barrido, solo la etiqueta «MARKETING DIGITAL», que entra tenue. Vacío del todo, solo de 11,77 a 11,83 s.
  - 16,07–16,45 s: solo la etiqueta «INTELIGENCIA ARTIFICIAL».
  - 22,9–23,4 s y 30,0–30,27 s: sin texto, pero con el teléfono o la foto en pantalla.
  - 26,2–26,45 s: el título de la escena 7 ya se fue, y de 26,27 a 26,43 s queda la placa sola (sugerencia 3).
  - 40,7–41,1 s: el logo del cierre antes del mensaje, como en la v1.
- **Hueco largo** (cambio 2): de 34,15 a 34,75 s no hay nada que leer, unos 0,55 s. El texto del reconocimiento se va antes del corte, y después la placa de horarios tiene solo la etiqueta tenue hasta que llega «Lunes».

## Control contra el manual (sección 13)
- [x] `verificar_video.py` sin errores en los dos archivos.
- [x] **Logo**:
  - Negativo de 112 px sobre azul en las escenas 7 y 9 (no sobre la foto), con ~43 px de aire hasta el título.
  - A color sobre blanco en el cierre.
  - En la escena 9 también se ve el logo en la diapositiva proyectada, como parte de la foto.
- [x] **Colores, tipografías y firma**: sin cambios desde la v1. Las placas nuevas usan las mismas plantillas, y las fotos van sin efectos.
- [x] **Textos**: sin errores, iguales al brief y sin `[CONFIRMAR]` en pantalla. El WhatsApp sigue sin confirmar (pendiente ya conocido).
- [x] **Subtítulos**: no aplica, no hay voz.
- [x] **Vertical**: ver «Zonas seguras».
- [x] **Gancho y duración**: el gancho no cambió, y la duración es de 45,0 s, el máximo para reels.
- [ ] **Ritmo y lectura**: la escena 9 se lee justo y deja un hueco (cambio 2).
- [ ] **Audio**: −14,0 LUFS y −1,7 / −1,9 dBTP están bien, pero la música es provisoria y no tiene licencia (pendiente ya conocido).
- [ ] **Autorización de imagen**: ahora aparecen personas, y la autorización está en `[CONFIRMAR]` en el brief (ver «Pendientes»).
- [ ] **Cierre sin redes ni web**: es el cambio 4 de la v1 y lo decide la persona. No lo vuelvo a marcar.
- [ ] **Encuadre**: el acercamiento corta al docente en la escena 9 (cambio 1).
- [x] **Coherencia con el guion**:
  - Están las 11 escenas y el barrido en 11,3 s. Las duraciones del montaje suman 45,0 s: 2,7 + 5,367 + 3,233 + 4,767 + 3,767 + 3,2 + 3,233 + 3,733 + 4,3 + 6,4 + 4,3.
  - Las piezas coinciden con la tabla: 5 `escena` (3 con clip y rótulo, 2 con foto y sin rótulo), 1 `frase`, 4 `destacados`, el `cierre` y la `transicion`.

## Cambios requeridos (bloquean la publicación)
Los dos son en `09-google` y salen en un solo render (`montar.py … --anuncio`).

1. [00:30.0–00:34.3] **Escena 9: el acercamiento le corta la cabeza al docente.**
   - Qué pasa:
     - El docente está pegado al borde derecho de la foto, y el acercamiento (de 1,02 a 1,08, con el centro en el 60 % del ancho) lo va sacando del cuadro.
     - A 30,0 s la cabeza entra justo. Desde ~31,5 s el borde le corta la nuca, y a 34,2 s lo corta por detrás de la oreja.
     - Pasa igual en el anuncio. Ver `trabajo/rev-v2/docente_borde.png`, `esc9_final.png` y `anuncio_esc9_final_100.png`.
   - Qué hacer: en `09-google`, `"enfoque": "100% 35%"`.
     - El acercamiento queda fijo en el borde derecho: el docente queda entero toda la escena, y la cabeza termina a unos 14 px del borde.
     - Lo que se pierde es a la izquierda. Ahí hay una cara cortada por el borde (el alumno de saco a rayas, x 0–25 a 30,0 s), que así sale antes del cuadro.
     - El encuadre vertical no cambia, porque la foto llena el ancho justo.
   - Después: mirar el primer y el último cuadro de la escena (30,0 y 34,27 s) en los dos archivos. (responsable: editor)
2. [00:30.2–00:34.75] **Escena 9: el texto se va antes del corte, se lee justo y deja un hueco antes de los horarios.**
   - Qué pasa:
     - Son 12 palabras, y la plantilla `escena` saca el texto 0,5 s antes del final. Entre que entra (30,22 s) y que empieza a salir (33,8 s) hay 3,6 s, es decir 3,35 palabras por segundo.
     - Es más que el 3,2 que fue el límite en la v1, y es la única escena nueva que pasa de 3.
     - Además, de 34,15 a 34,75 s no hay nada que leer (ver «Pantallas vacías»). Un hueco así ya se corrigió en la v1 (cambio 2).
   - Qué hacer: en `09-google`, `"salida": 0`. Con eso:
     - el texto queda hasta el corte (34,3 s): 4,1 s, a 2,9 palabras por segundo;
     - el hueco baja a ~0,45 s con la etiqueta a la vista, como en los demás cortes a placas;
     - la duración no cambia.
   - Después: mirar 34,1–34,8 s cuadro por cuadro. (responsable: editor)

Después de corregir, volver a correr `verificar_video.py` en los dos archivos y pasar a la vuelta 2.

## Pendientes que dependen de la persona (no son cambios del equipo, pero mientras sigan abiertos el video no se publica)
- **Autorización de imagen de los alumnos y del docente** (nuevo en la v2): está en `[CONFIRMAR]` en el brief y en el guion. Sin ella no se publica (manual, secciones 11 y 13). Ver «Para validar» sobre las edades.
- **Cierre** sin redes ni web (cambio 4 de la v1) y **WhatsApp** sin confirmar para este curso.
- **Música** provisoria, sin comprobante de licencia.
- **Originales** de los clips en alta resolución.
- **EcoHogar Salta y Nutreando**: si existen, y si hay permiso.
- **Constancia** del reconocimiento de Google Argentina.
- **Logos de terceros**: confirmación de la persona.
- **Fecha de publicación** y **aprobación final**.

## Sugerencias (no bloquean)
1. **Horarios** [00:34.3–00:40.7]: la escena perdió 0,1 s y quedó a 3,3 palabras por segundo. Igual, cada horario se lee más de 5 s.
   - Como la escena 7 ya dice «Modalidad presencial / Sede Centro» y el cierre lo repite, la nota puede quedar en `"nota": "3\u00a0meses (12\u00a0clases)"`.
   - Así son 17 palabras (2,7 por segundo), y «Sede Centro» deja de aparecer tres veces. (guionista)
2. **Escenas 4 y 5 seguidas** [00:16.07]: son dos `destacados` iguales, y en el corte el bloque salta.
   - La etiqueta pasa de y ≈ 400 a y ≈ 612, y las tarjetas, de 211 a 148 px de alto. Se ve como si la placa se reacomodara.
   - Para que se vean como una misma pantalla que cambia de lista, la plantilla tendría que permitir alinear el bloque arriba (un parámetro nuevo, documentado). Es cuestión de gusto. (motion)
3. **`"salida": 0` también en `06-web` y `07-aula`**: los títulos quedarían hasta el corte (hoy se van unos 0,4 s antes), y desaparece la placa sola de 26,27–26,43 s. Es opcional. (editor)
4. **Fotos en el anuncio al 115–122 %** (ver «Fotos»): a la vista no se nota. Pedir los originales de las fotos como documento, o anotarlo en «Decisiones y excepciones» junto con la ampliación de los clips. (guionista)
5. **Guion al día**. Cambiar en `guion.md`:
   - «Ritmo» dice que el acorde final cae en 35,4 s: ahora es 40,7 s.
   - «Lectura» habla de las escenas 6, 7 y 8 como las más justas y de un límite de 40 s.
   - En las notas, «los títulos de las escenas 3 y 5» ahora son los de la 3 y la 6.
   - La nota de horarios ya entra en un renglón. (guionista)

Siguen valiendo las sugerencias 1 y 4 a 8 de la vuelta 1 de la v1, y la 3 (placas quietas: ahora 4,17–8,07 s y 36,1–40,7 s). La sugerencia 2 de la v1 quedó resuelta: «OpenAI Codex» se lee 2,5 s.

## Para validar con una persona
- **Edades**: en la foto del docente (escena 7, 23,0–26,3 s) hay tres alumnos que se ven muy jóvenes:
  - dos chicos al fondo, uno de pelo enrulado y otro de anteojos (x ≈ 420–500, y ≈ 1030–1080 en el cuadro de 25,5 s);
  - la chica de buzo gris del medio (x ≈ 580–660), que parece ser la misma que en la escena 9, cerca de la diapositiva (x ≈ 640–740).

  No puedo asegurar que sean mayores de edad. En el reel sus caras miden de 20 a 45 px, y en el anuncio, un tercio más. Si alguno es menor y no hay constancia, la foto no se usa (CLAUDE.md). Ver `trabajo/rev-v2/personas_*.png`.
- **Nombre del docente en pantalla**: la diapositiva de la escena 9 dice «Ing. Gustavo Viollaz / IITA – Instituto de Innovación y Tecnología», y se lee en las dos versiones (30,0–34,3 s).
  - Ese nombre no está en el brief. ¿Es el docente de este curso, y se puede mostrar?
  - Si no se puede, hay que retocar una copia de la foto (`tapar` sirve solo para clips) o usar la alternativa del guion para la escena 9.
- **Sede y fecha de las fotos**: la escena 7 pone «Modalidad presencial / Sede Centro» sobre la foto. ¿Es el aula de la Sede Centro? Si las fotos son de una edición anterior del curso, sirven como imagen de la modalidad, pero conviene saberlo.
- **Lo mismo que en la v1**: los punteros y las palabras inventadas de las recreaciones, los íconos de Facebook e Instagram, la etiqueta de IA de Meta y la constancia del reconocimiento.

---

# Revisión: Curso de Marketing Digital + IA (v2, vuelta 2)  ·  27/12/2026
**Resultado:** CAMBIOS REQUERIDOS. No queda ningún cambio para el equipo: lo que sigue abierto depende de la persona.

Vuelta 2 de 2 de la v2. Cambios aplicados en `montaje.json`, y es lo único que cambió respecto del montaje de la vuelta 1:
- `09-google`: `"enfoque": "100% 35%"` y `"salida": "0"`;
- `06-web` y `07-aula`: `"salida": "0"` (sugerencia 3).

Las escenas se volvieron a renderizar todas a las 12:39. Corrí `verificar_video.py` en los dos archivos, y las hojas `trabajo/revision_9x16.jpg` y `trabajo/revision_anuncio-9x16.jpg` ahora son las de esta vuelta. Los cuadros están en `trabajo/rev-v2-2/`.

## Datos técnicos
| Archivo | Destino | Duración | Resolución | Códec | Sonoridad | Pico real | Resultado |
|---|---|---|---|---|---|---|---|
| `salida/2026-12-26_marketing-digital-ia-9x16.mp4` | reels | 45,0 s (1350 cuadros) | 1080×1920, 30 fps | H.264 High 5.0, yuv420p, ~0,91 Mb/s, `+faststart` · AAC LC 48 kHz, ~208 kb/s | −14,0 LUFS | −1,7 dBTP | aprobado, sin ERROR ni AVISO |
| `salida/2026-12-26_marketing-digital-ia-anuncio-9x16.mp4` | anuncio | 45,0 s (1350 cuadros) | 1440×2560, 30 fps | H.264 High 5.1, yuv420p, 10,0 Mb/s constantes, `+faststart` · AAC LC 48 kHz, ~272 kb/s · 57,7 MB | −14,0 LUFS | −1,9 dBTP | aprobado, sin ERROR ni AVISO |

## Lo que se resolvió
- **Cambio 1 (docente), resuelto.** Lo revisé a 30,0, 31,5, 33,0 y 34,27 s (`docente_borde.png`):
  - la cabeza del docente queda entera en toda la escena, en los dos archivos (`esc9_final.png`, `anuncio_esc9_final_100.png`);
  - a la izquierda, la cara cortada del alumno de saco a rayas sale del cuadro antes de 31,5 s;
  - en el último segundo el borde toca la cabeza de un alumno del fondo, que casi no se ve porque lo tapa la alumna de adelante, y las nucas de las dos alumnas de la izquierda (`izq_zoom.png`). Las caras quedan enteras. Lo doy por bueno.
- **Cambio 2 (texto de la escena 9), resuelto.**
  - El título y la bajada siguen enteros hasta el último cuadro (34,267 s): se leen de 30,22 a 34,3 s, unos 4,1 s, a 2,9 palabras por segundo.
  - Después del corte solo queda la etiqueta de horarios de 34,3 a 34,73 s (unos 0,43 s), hasta que «Lunes» se lee. Es como en los demás cortes a placas. Ya no hay un tramo sin nada que leer (`corte_9a10.png`).
- **Sugerencia 3, aplicada.**
  - «Páginas web y landing pages con IA» queda entero hasta 22,967 s, el último cuadro antes del corte de 23,033 s (`corte_6a7.png`).
  - «Modalidad presencial / Sede Centro» queda hasta 26,233 s, el último cuadro antes del corte de 26,267 s (`corte_7a8.png`). Ahora el único momento sin texto es la placa sola de 26,27 a 26,5 s, antes de que entre la primera tarjeta.
- **No se rompió otra cosa.**
  - Los cortes caen en los mismos cuadros en los dos archivos: 2,7, 8,067, 11,3 (barrido), 16,067, 19,833, 23,033, 26,267, 30,0, 34,3 y 40,7 s.
  - La música coincide con el video (0 ms de desfase), así que los cortes siguen sobre los tiempos.
  - Los tramos quietos son los mismos de antes: 4,17–8,07 s y 36,1–40,7 s, ya conocidos.
  - El reel y el anuncio coinciden cuadro a cuadro.
  - El teléfono, los clips, las placas y el cierre se ven igual que en la vuelta 1 en la hoja de contactos.

## Cambios requeridos (bloquean la publicación)
No queda ninguno que pueda hacer el equipo. Según el flujo, como esta es la segunda y última vuelta, lo que sigue abierto lo decide la persona.

## Pendientes que dependen de la persona (mientras sigan abiertos, el video no se publica)
- **Autorización de imagen** de los alumnos y del docente. Está en `[CONFIRMAR]` en el brief. Al consultarla, sumar las dudas de «Para validar» de la vuelta 1: las edades, el nombre en la diapositiva y la sede.
- **Cierre** sin redes ni web (cambio 4 de la v1) y **WhatsApp** sin confirmar para este curso.
- **Música** provisoria, sin comprobante de licencia.
- **Originales** de los clips en alta resolución.
- **EcoHogar Salta y Nutreando**: si existen, y si hay permiso.
- **Constancia** del reconocimiento.
- **Logos de terceros**: confirmación de la persona.
- **Fecha de publicación** y **aprobación final**.

## Sugerencias (no bloquean)
- **Horarios**: la nota queda como está, porque la persona pidió que los horarios vayan junto con la modalidad y la duración. Se lee a 3,3 palabras por segundo, con cada horario más de 5 s en pantalla. La sugerencia 1 de la vuelta 1 queda cerrada.
- **Guion al día**: anotar en «Decisiones y excepciones al manual» que en las escenas 6, 7 y 9 el texto también queda hasta el corte (`salida` 0), y que la 9 usa el enfoque al 100 % para que no se corte el docente. También siguen pendientes las correcciones de la sugerencia 5 de la vuelta 1. (guionista)
- Siguen valiendo las sugerencias 2 y 4 de la vuelta 1: el salto de bloque entre las escenas 4 y 5, y las fotos al 115–122 % en el anuncio.

## v2.1 (27/12/2026), control del coordinador
Cambio de texto pedido por la persona después de la vuelta 2: la escena 3 pasa a tener el título «Meta Ads» y la bajada «Campañas en Instagram y Facebook». No cambian las duraciones, los cortes ni los encuadres.
- `verificar_video.py`: reel de 45,0 s, −14,0 LUFS, −1,7 dBTP; anuncio de 1440×2560, −14,0 LUFS, −1,9 dBTP. Sin errores ni avisos.
- Cuadros a 8,3, 8,6, 9,0 y 10,8 s: el título se lee entero desde unos 8,5 s hasta el barrido (10,87 s), unos 2,3 s. La bajada entra a unos 8,9 s y son 7 palabras en total, a unas 2,9 palabras por segundo. El texto queda dentro de las zonas seguras y no tapa el rótulo «Imagen ilustrativa».
- La autorización de imagen y las edades de las fotos de las escenas 7 y 9 quedan confirmadas por la persona.

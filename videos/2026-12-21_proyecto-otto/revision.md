# Revisión: taller de verano «Proyecto Otto» (v1, reel 9:16)  ·  21/12/2026
**Resultado:** CAMBIOS REQUERIDOS

Vuelta 1 de 2. Revisé la hoja de contactos `trabajo/revision_9x16.jpg` (1 cuadro por segundo) y cuadros sueltos a resolución completa en los cortes, el barrido, las placas, el cierre y el primer y el último segundo (`trabajo/rev_*.png`). Además medí cuánto tiempo se lee cada título y en qué tramos la imagen queda quieta.

## Datos técnicos
| Archivo | Destino | Duración | Resolución | Códec | Sonoridad | Pico real | Resultado |
|---|---|---|---|---|---|---|---|
| `salida/proyecto-otto-9x16.mp4` | reels | 35,0 s | 1080×1920, 30 fps | H.264 High, yuv420p (CRF 18, `+faststart`) · AAC 48 kHz estéreo, ~200 kb/s | −14,1 LUFS | −1,2 dBTP | aprobado, sin ERROR |

## Control contra el manual (sección 13)
- [x] `verificar_video.py` sin errores.
- [x] Logo: negativo sobre azul noche en escenas y placas, y a color sobre blanco en el cierre. No está deformado y tiene su área de respeto. Mide 106 px en las escenas, 142 px en las placas y unos 500 px en el cierre, siempre por encima del mínimo de 90 px.
- [x] Colores, tipografías (Montserrat 800, Inter 600) y elementos de firma: hay franja bajo cada título y bajo cada tarjeta, y un solo barrido de cuatro colores (0:12,0–0:13,0). Los cortes son directos y no hay efectos, fuentes ni colores fuera del manual.
- [x] Textos sin errores. Revisé las tildes del voseo: «Construí», «Transformá», «Aprendés», «Programalo» y «Hacelo» (estas dos últimas van sin tilde y están bien). También «Miércoles» y «años». Cada dato coincide con el brief: Proyecto Otto, taller de verano 2027, Arduino, desde los 11 años, 12 clases en enero y febrero, miércoles y jueves de 17 a 19:30 h, presencial en la Sede Centro, inscripciones abiertas y WhatsApp 387 544-2676. No aparece el precio ni ningún `[CONFIRMAR]` en pantalla.
- [x] Subtítulos: **no aplica**. El video no tiene locución y todo el texto ya está en pantalla, así que no hace falta `.srt`.
- [x] Vertical: todo el texto queda entre y = 426 y y = 1479, y el logo de las placas empieza en y = 253. Los márgenes laterales miden 80 px o más. En los 420 px de abajo solo quedan el fondo y la franja de pie del cierre, que es decorativa.
- [x] Gancho antes de los 2 s: Otto bailando se ve desde el cuadro 0 y el título se lee desde 0,37 s. El video dura 35 s, dentro del rango de 20 a 45 s para reels.
- [x] Ritmo: en las escenas, el clip o la foto siempre tienen movimiento, y no hay cortes sobre voz porque no hay voz. Las placas quedan quietas unos 3 s (ver la sugerencia sobre `09-info`).
- [ ] Texto en pantalla: «Con tu propio estilo» se lee 1,7 s, por debajo del mínimo de 2 s (cambio 3).
- [ ] Audio: la sonoridad y el pico están bien y el final tiene un fundido de 1,8 s, pero **la música es provisoria y no tiene licencia** (cambio 2).
- [x] Autorización de imagen: los clips no muestran personas. Las fotos del aula tienen autorización de los padres, confirmada por la persona.
- [ ] **El cierre no tiene redes ni web** (cambio 1).
- [x] Coherencia con el guion: están las 11 escenas con sus duraciones (2,5 × 5 + 4 + 2,5 + 2,5 + 4,5 + 4 + 5 s), el barrido después de la escena 5 y el cierre de marca. Los textos son los del guion.

## Cambios requeridos (bloquean la publicación)
1. [00:30.0–00:35.0] El cierre no tiene redes ni web. Está pendiente de la misma decisión que en `2026-12-21_curso-ia-en-accion` (cambio 1). → Cuando la persona lo confirme, completar `web` en `11-cierre` de `montaje.json` (por ejemplo, `"@iita_salta · iita.com.ar"`), dejar `redes: "WhatsApp 387 544-2676"`, volver a renderizar y mirar el cuadro de las 0:32. (responsable: editor; el dato lo confirma la persona)
2. [00:00–00:35.0] La música es provisoria y no hay comprobante de licencia en la carpeta (sección 10). Está pendiente, igual que en «IA en acción». → Cambiarla por un tema con licencia, dejarla en −14 LUFS y −1 dBTP o menos, y guardar el comprobante en la carpeta (por ejemplo, `licencia-musica.txt`). Conviene conservar los acentos en el barrido y en el cierre. (responsable: editor)
3. [00:10.0–00:12.5] «Con tu propio estilo» se lee completo solo entre 0:10,37 y 0:12,03, es decir, 1,7 s. El barrido arranca 0,475 s antes del corte y tapa el título. El manual (sección 4) pide que un texto nunca quede menos de 2 s. Los demás títulos de 2,5 s se leen 2,0 s, justo en el límite. → En `montaje.json`, cambiar `05-estilo` de `dur: 2.5` a `2.8` y `06-movimiento` de `4` a `3.7`. El total sigue en 35 s y la placa todavía se lee unos 2,7 s. Después mirar los cuadros entre 0:10,5 y 0:12,8. (responsable: editor)

Los tres se resuelven en el mismo render. Después hay que volver a correr `verificar_video.py` y pasar a la segunda revisión.

## Sugerencias (no bloquean)
- **Más variedad de tomas, ya que el pedido era un video dinámico.**
  - Las escenas 3 (0:05–0:07,5, `135227.mp4` desde 32,8 s) y 5 (0:10–0:12,5, desde 40 s) son casi la misma toma: el mismo Otto de pelo naranja, con la misma luz rosa, de frente y con el cable. Están separadas por solo 2,5 s, y la escena 10 (0:26–0:30) vuelve a ese robot.
  - En la 4 («Hacelo bailar», plano general de `135233.mp4`) el robot ocupa apenas un sexto del ancho, así que casi no se ve el baile.
  - Propuesta: invertir el orden de las escenas 4 y 5 y cambiar sus imágenes. `04-estilo`, con «Con tu propio estilo», iría sobre `135233.mp4` desde 10,3 s (el set de luces neón). `05-baile`, con «Hacelo bailar», iría sobre `135233.mp4` desde 5,0 s (Otto con saco en primer plano, bailando de frente).
  - Así el robot de pelo naranja aparece una vez menos, el baile se ve grande, y la última toma antes de «Transformá tus ideas en movimiento» es un baile, lo que conecta con la placa. (guionista y editor)
- **Ampliación** (manual, sección 11: máximo 120 %). Ya se sabe que el material está comprimido, pero conviene tener los números:
  - `135230.mp4` (0:02,5–0:05) va al **200 %**: 640×304 se escala hasta cubrir los 608 px de alto de la tarjeta y se recorta a lo ancho. Es la toma más blanda del video.
  - Los clips de 848×480 van al 127 %.
  - La foto `135102.jpg` (757×1600, a pantalla completa) va del 143 % al 154 % con el acercamiento.
  - Lo más simple es pedirle a la persona los videos originales, enviados por WhatsApp como **documento** (así no se comprimen) o subidos al Drive de la biblioteca, y volver a renderizar. (editor; los archivos los envía la persona)
- [00:21.5–00:30.0] La placa `09-info` está quieta unos 3,5 s (de 0:22,1 a 0:25,6, con solo el fundido del logo al principio). Además, la escena 10 tiene unas 12 palabras («Presencial · Sede Centro» más el horario) y se lee 3,4 s, cuando el manual pide alrededor de 4. → Pasar `09-info` de 4,5 a 4 s y `10-horario` de 4 a 4,5 s. El total no cambia y el dato más importante queda más tiempo. (editor)
- [00:26.0–00:30.0] «de 17 a 19:30 h» escribe una hora sin minutos y la otra con minutos. El brief y el texto de la publicación dicen «17:00 a 19:30 h». Para que sea parejo, queda mejor «Miércoles y jueves, / de 17:00 a 19:30 h», que entra en la segunda línea. (guionista)
- Portada del reel: el primer cuadro todavía no tiene título. Al publicar, elegir como portada el cuadro de 0:01,5 («Taller de verano 2027 / Proyecto Otto»).
- Nombre del archivo (sección 12): renombrarlo a `2026-12-21_proyecto-otto_9x16.mp4` al subirlo a la carpeta compartida. (editor)
- Plantilla `escena`: sigue pendiente lo de la sombra del logo (`drop-shadow`), ya anotado en la revisión de «IA en acción». Se resuelve en la plantilla, no en este video. (motion)

## Para validar con una persona
- **Cuenta y web del cierre** (cambio 1). Es la misma decisión que en «IA en acción». Cuando se confirme, actualizar también CLAUDE.md, el manual y `app/contexto/instituto.md`.
- **Música con licencia** (cambio 2): de qué biblioteca sale.
- **Fecha de publicación**: sigue en `[CONFIRMAR]` en el brief. Como las clases empiezan en enero, conviene publicarlo lo antes posible.
- **Videos originales** de los robots, si la persona los tiene sin comprimir (ver la sugerencia sobre la ampliación).
- **Aprobación final** de la persona: está pendiente en el guion.

---

# Revisión: taller de verano «Proyecto Otto» (v3, reel 9:16) · vuelta 2  ·  22/12/2026
**Resultado:** CAMBIOS REQUERIDOS

Vuelta 2 de 2. La v3 cambia casi todas las tomas por material de la carpeta de Drive «Proyecto otto». Volví a correr `verificar_video.py` (la hoja `trabajo/revision_9x16.jpg` ahora es la de la v3) y saqué cuadros a resolución completa en el primer y el último segundo, los cortes, la entrada de cada título, el barrido y el cierre (`trabajo/rev2/`). También hice recortes 1:1 de las tomas ampliadas, del logo sobre video y de los fondos donde podía haber caras.

**Lo que se resolvió desde la vuelta 1:** el cambio 3 está corregido: «Con tu propio estilo» ahora se lee completo de 0:10,37 a 0:12,33, unos 2,0 s, que es el mínimo del manual. También se aplicaron las sugerencias: hay ocho tomas distintas sin repetir robot, `09-info` dura 4 s y `10-horario` 4,5 s, y el horario dice «de 17:00 a 19:30 h». Los cambios 1 y 2 (cierre y música) siguen pendientes de la persona.

## Datos técnicos
| Archivo | Destino | Duración | Resolución | Códec | Sonoridad | Pico real | Resultado |
|---|---|---|---|---|---|---|---|
| `salida/proyecto-otto-9x16.mp4` (v3) | reels | 35,0 s | 1080×1920, 30 fps | H.264 High, yuv420p, `+faststart`, CRF 18 (~1,8 Mb/s, poco porque el material de origen es blando) · AAC LC 48 kHz estéreo, ~208 kb/s | −14,1 LUFS | −1,3 dBTP | aprobado, sin ERROR |

Ampliación de cada toma (manual, sección 11: máximo 120 %):

| Escena | Toma | Origen | Encuadre | Ampliación |
|---|---|---|---|---|
| 1 (0:00–0:02,5) | `WA0046.mp4` | 478×850 | pantalla completa | **226 %** |
| 2, 3, 5 y 7 | fotos `WA0066`, `WA0067`, `WA0082`, `WA0064` | 1600×747 | tarjeta | 83 % → 88 % con el acercamiento |
| 4 y 8 | `WA0068.mp4`, `WA0070.mp4` | 848×478 | tarjeta | 127 % |
| 10 (0:25,5–0:30) | `WA0045.mp4` | 478×850 | pantalla completa | **226 %** |

## Control contra el manual (sección 13)
- [x] `verificar_video.py` sin errores.
- [x] Logo: en las escenas va el negativo (unos 108 px, de y = 272 a 380) y en el cierre va a color sobre blanco. No está deformado y tiene su área de respeto. En las escenas 1 y 10 queda sobre el video en lugar de sobre azul noche. Lo revisé cuadro a cuadro entre 0:00,6 y 0:02,4 y entre 0:25,8 y 0:29,5: siempre cae sobre el teclado o el gabinete oscuros, y «IITA» se lee bien. Ver la sugerencia 3.
- [x] Colores, tipografías y firma: hay franja bajo cada título y bajo cada tarjeta, y un solo barrido de cuatro colores (0:12,33–0:13,3). No hay efectos, fuentes ni colores ajenos al manual. Las tomas nuevas tienen color parejo y luz de aula.
- [x] Textos: no cambiaron respecto de la v2 y siguen correctos. Revisé las tildes («Construí», «Transformá», «Aprendés», «Miércoles», «años») y que «Programalo» y «Hacelo» van sin tilde. Cada dato coincide con el brief. En pantalla no hay precio ni `[CONFIRMAR]`. Cada imagen va con su título: el alumno armando con «Construí tu robot», el código de Arduino en pantalla con «Programalo con Arduino», el pájaro bailando con «Hacelo bailar» y los tres robots personalizados con «Con tu propio estilo».
- [x] Subtítulos: **no aplica**. No hay locución, así que no hace falta `.srt`.
- [x] Vertical: en las escenas a pantalla completa el texto va de y ≈ 1200 (etiqueta de la escena 10) a 1480, y la franja termina antes de y = 1500. En la tarjeta las caras quedan entre y = 840 y 1448. Arriba, en la escena 10, a veces entra la cabeza del robot (~y = 200), que no es ni texto ni cara.
- [x] Gancho: Otto bailando a pantalla completa desde el cuadro 0, con el título legible desde 0,37 s. El video dura 35 s, dentro del rango de 20 a 45 s.
- [x] Ritmo: todas las tomas se mueven. Los videos tienen movimiento propio y las fotos un acercamiento de 2,5–2,8 s. Las placas quedan quietas como máximo unos 3 s.
- [ ] Audio: −14,1 LUFS y −1,3 dBTP, bien, pero **la música sigue siendo provisoria** (cambio 2).
- [ ] **Autorización de imagen** de tres tomas con alumnos de frente (cambio 3).
- [ ] **El cierre no tiene redes ni web** (cambio 1).
- [x] Coherencia con el guion: están las 11 escenas con las tomas del guion v3 y sus duraciones (2,5 × 4 + 2,8 + 3,7 + 2,5 × 2 + 4 + 4,5 + 5 = 35 s). También están el barrido después de `05-estilo` y el cierre de marca.

## Cambios requeridos (bloquean la publicación)
1. [00:30.0–00:35.0] El cierre todavía no tiene redes ni web. Sigue pendiente de la persona, igual que en la vuelta 1 (cambio 1). (responsable: editor; el dato lo confirma la persona)
2. [00:00.0–00:35.0] La música es provisoria y no hay comprobante de licencia en la carpeta. Sigue pendiente, igual que en la vuelta 1 (cambio 2). (responsable: editor; la biblioteca de música la elige la persona)
3. [00:02.5–00:05.0], [00:16.5–00:19.0] y [00:19.0–00:21.5] Aparecen alumnos con la cara visible y la autorización sigue en `[CONFIRMAR]` en el brief: en la escena 2 un alumno con anteojos de frente (`WA0066`), en la 7 dos alumnos de frente (`WA0064`) y en la 8 una alumna de frente (`WA0070`). Son menores, y sin constancia no se publica (manual, sección 11, y CLAUDE.md). Los fondos están limpios: el reflejo del televisor en la 2, la cabeza detrás de la notebook en la 3 y la persona detrás del vidrio en la 8 no muestran caras. → Cuando llegue la constancia, sacar el `[CONFIRMAR]` del brief y pasar `autorizacion: "si"` en el catálogo. Si no llega, cambiar esas tres tomas por otras sin caras y con autorización en el catálogo: `WA0069.jpg` (manos armando la cabeza roja y blanca), `WA0060.mp4` de 0 a 2,5 s (Otto verde caminando en el aula, con la alumna de fondo sin cara, que revisé) y `WA0071.jpg` (manos encajando la cabeza). Así el video pierde a los chicos en el aula, por eso conviene conseguir la autorización. (responsable: la persona confirma; guionista y editor si hay que cambiar tomas)

No encontré errores nuevos en la v3. Los tres cambios dependen de decisiones de la persona y se pueden resolver en un mismo render.

## Sugerencias (no bloquean)
1. **Ampliación al 226 % en las escenas 1 y 10** (la evaluación que se pidió):
   - **Se nota.** En los recortes 1:1 de 0:01,5 y 0:27,5, los bordes de los sensores y de las piezas quedan blandos, con halos y bloques de compresión en la mesa y en la pared. Al lado, el pájaro de la escena 4 (127 %) se ve claramente más definido. En el teléfono parece un video de celular algo fuera de foco, pero no pixelado: el robot es grande, de colores planos y se mueve, y eso lo disimula. El texto y el logo no se ven afectados.
   - **Con lo que hay no existe una solución mejor.** Pasarlas a la tarjeta no baja la ampliación (sigue en 226 %, porque se escala por el ancho) y además recorta el robot. Una toma horizontal a pantalla completa quedaría al 402 %. La única vertical con más resolución es la foto `WA0073.jpg`, que igual va al 145 %, es fija y repite el robot oso de la escena 5. Una ventana vertical más chica (608×1080, al 127 %) necesita una plantilla nueva y le quita fuerza al gancho.
   - **Recomendación:** mantenerlo así y pedir los originales de `WA0046` y `WA0045`, enviados como documento o subidos al Drive sin pasar por WhatsApp. Con un original de 1080×1920 la ampliación baja al 100 % con solo reemplazar el archivo y volver a renderizar. Si la persona prefiere cumplir el 120 % sin esperar, la única salida es pasar las escenas 1 y 10 a tomas horizontales en la tarjeta (por ejemplo, `WA0060.mp4` al 127 %), pero se pierde el gancho a pantalla completa y no lo recomiendo. (editor; los archivos los manda la persona)
2. [00:10.0–00:12.8] Por el acercamiento, la oreja izquierda del robot oso queda cortada unos 30 px contra el borde. → En `05-estilo`, cambiar `"9x16": {"enfoque": "40% 50%"}` por `"30% 50%"`. Así entran completos los tres robots, de la oreja del oso al pie del rosa. (editor)
3. [00:00.0–00:02.5] y [00:25.5–00:30.0] Logo sobre video: el manual (sección 2) prevé sobre video solo el isotipo como marca de agua, arriba a la derecha. La plantilla `escena` pone el logo completo arriba a la izquierda, y además con `drop-shadow`. Esto ya se anotó en «IA en acción» y se resuelve en la plantilla. En este video se lee bien en todos los cuadros que revisé. Para cumplir el manual al pie de la letra sin tocar la plantilla, se puede poner `"marca": 0` en `01-gancho` y `10-horario`: el logo sigue presente en las otras seis escenas, en las dos placas y en el cierre. (motion; la regla la define la persona)
4. Portada del reel: elegir el cuadro de 0:01,5 (Otto verde con «Taller de verano 2027 / Proyecto Otto»). El cuadro 0 no tiene título.
5. Nombre del archivo: renombrarlo a `2026-12-21_proyecto-otto_9x16.mp4` al subirlo a la carpeta compartida (sección 12). (editor)
6. Catálogo: `WA0046` y `WA0060` dicen «una alumna de fondo» pero tienen `menores: false`. No cambia nada en este video, porque no se ve la cara, pero conviene corregirlo para que el filtro de autorizaciones no falle en otros videos. (archivista)

## Para validar con una persona
- **Autorización de imagen** de los alumnos de las escenas 2, 7 y 8 (cambio 3). Si no llega, usar el plan B sin caras.
- **Redes y web del cierre** (cambio 1) y **música con licencia** (cambio 2), igual que en la vuelta 1.
- **Ampliación al 226 %** (sugerencia 1): o la persona manda los originales de `WA0046` y `WA0045`, o acepta explícitamente la excepción al manual para esta publicación. Ya que se piden, conviene probar también con `WA0079` y `WA0083`, los dos videos de más de 10 MB que el conector de Drive no dejó bajar.
- **Fecha de publicación**: sigue en `[CONFIRMAR]` en el brief. Las clases empiezan en enero, así que conviene publicar cuanto antes.
- **Aprobación final** de la persona: sigue pendiente en el guion. Esta fue la segunda vuelta de revisión: según el flujo, lo que quede abierto lo decide la persona.

> Respuesta del equipo (23/12/2026): la persona confirmó que hay autorización de imagen de los padres para los alumnos de `WA0066`, `WA0064` y `WA0070`. El bloqueante 3 de la vuelta 2 queda resuelto.

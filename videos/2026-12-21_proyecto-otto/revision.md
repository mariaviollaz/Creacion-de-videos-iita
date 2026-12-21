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

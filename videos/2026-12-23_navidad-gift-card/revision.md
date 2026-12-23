# Revisión: Navidad, Gift Card para los Talleres de Verano 2027 (v1, reel 9:16)  ·  23/12/2026
**Resultado:** CAMBIOS REQUERIDOS

Vuelta 1 de 2. Corrí `verificar_video.py` (hoja `trabajo/revision_9x16.jpg`, 1 cuadro por segundo) y saqué cuadros a resolución completa en `trabajo/rev/`:
- el primer y el último cuadro;
- cada fundido;
- la entrada y la salida de cada texto, cada 0,1 s;
- secuencias de las animaciones de las fotos (tarjeta y sobre, moño, LED, trazos, tapa de la caja y estela), recortadas al 100 %, 200 % y 400 % y comparadas con las imágenes originales de `biblioteca/medios/2026-12_navidad-gift-card/`.

## Datos técnicos
| Archivo | Destino | Duración | Resolución | Códec | Sonoridad | Pico real | Resultado |
|---|---|---|---|---|---|---|---|
| `salida/2026-12-23_navidad-gift-card-9x16.mp4` | reels (Reels, Historias y WhatsApp) | 24,8 s (744 cuadros) | 1080×1920, 30 fps | H.264 High, yuv420p, CRF 18, `+faststart` (~2,8 Mb/s) · AAC LC 48 kHz estéreo, ~194 kb/s | −14,0 LUFS | −2,5 dBTP | aprobado, sin ERROR |

Sin silencios. La música entra desde el cuadro 0 y se funde en el final (de −18 a −31 LUFS momentáneos entre 21,7 y 24,8 s), junto con el fundido a blanco del cierre.

## Control contra el manual (sección 13)
- [x] `verificar_video.py` sin errores.
- [x] **Logo**: siempre los PNG oficiales, sin sombra ni recolorear y sin deformar una vez asentados.
  - Placa (escena 5): negativo sobre azul noche, 150 px.
  - Tarjeta (escena 4): a color sobre blanco, unos 170 px. Tiene unos 45 px de aire hasta el título y unos 60 px hasta el filete, más que el medio cuadro (unos 30 px) que pide el manual.
  - Cierre: a color sobre blanco, 520 px.
  - Mientras entra la tarjeta (11,9–12,6 s) el logo se inclina con ella (ver la sugerencia 7).
- [x] **Colores, tipografías y firma**: azul noche, naranja y blanco, como pidió la persona. Montserrat e Inter, con franja bajo cada frase, en la tarjeta y al pie del cierre. Los fundidos son la excepción anotada en el guion. La plantilla nueva `frase` tiene desvíos de tamaño y peso que no están anotados (sugerencia 7).
- [x] **Textos**: los 11 textos coinciden letra por letra con los que dio la persona. «Elegí un taller. Nosotros lo convertimos en un regalo especial.» va partido en título y bajada.
  - Tildes y voseo: «Sorprendelos» (sor-pren-DE-los) y «Regalales» (re-ga-LA-les) son llanas terminadas en *s* y van sin tilde. Están bien «regalá», «Elegí», «Solicitá» y «PROMOCIÓN».
  - Los antetítulos salen en mayúsculas por el estilo de etiqueta, con los puntos suspensivos («…») y la tilde.
  - El WhatsApp (+54 9 387 544-2676) y las sedes (Centro y San Lorenzo Chico) coinciden con el brief y con `app/contexto/instituto.md`.
  - En pantalla no hay precio ni ningún `[CONFIRMAR]`.
- [x] **Subtítulos**: no aplica. No hay locución, así que no hace falta `.srt`.
- [x] **Vertical**:
  - El texto va de y ≈ 350 (antetítulo de la escena 1) a y ≈ 1460 (franja de la escena 2), con márgenes laterales de 80 px o más.
  - La cara del chico va de y ≈ 330 a 650. El pelo llega a y ≈ 245, en el borde de la zona de 250 px, pero sin texto ni rasgos adentro.
  - En los 420 px de abajo solo hay fondo y la franja de pie del cierre.
- [x] **Gancho y duración**: el sobre con el moño se ve desde el cuadro 0, «ESTA NAVIDAD…» aparece a los 0,6 s y la frase se lee desde 1,75 s. El video dura 24,8 s, dentro del rango de 20 a 45 s para reels (sobre Historias, ver la sugerencia 8).
- [x] **Ritmo**: todas las fotos tienen cámara y luces en movimiento, ninguna imagen queda quieta más de 3 s y no hay voz que cortar. Tiempos de lectura medidos cuadro a cuadro, todos de 2 s o más:

  | Texto | Se lee completo | Tiempo |
  |---|---|---|
  | «Sorprendelos con un regalo diferente.» | 1,75–4,3 s | 2,5 s |
  | «Regalales la oportunidad de imaginar, crear y descubrir.» | 5,6–8,7 s | ~3 s |
  | «Esta Navidad, regalá futuro.» | 9,5–11,6 s | 2,1 s |
  | Tarjeta | 12,5–15,0 s | 2,5 s |
  | «Elegí un taller.» | 17,0–19,5 s | 2,5 s |
  | «Nosotros lo convertimos en un regalo especial.» | 17,55–19,6 s | 2,05 s |
  | Cierre | 20,6–24,2 s | 3,6 s |
- [ ] **Audio**: sonoridad y pico correctos, pero la música es provisoria y no hay comprobante en la carpeta (pendiente ya conocido).
- [ ] **Origen y derechos de las imágenes**: pendiente ya conocido.
- [ ] **El cierre no tiene redes ni web** (cambio 3).
- [ ] **Nada que haga ver el video artificial** (pedido de la persona): hay dos defectos en la escena 3 (cambios 1 y 2).
- [x] **Coherencia con el guion**: están las 6 escenas con sus duraciones (5 + 5 + 3,2 + 3,8 + 5,6 + 5 − 2,8 de fundidos = 24,8 s). También están los 4 fundidos de 0,6 a 0,8 s, el paso sin corte de la escena 3 a la 4 (mismo fondo, que se desenfoca entre 11,6 y 12,3 s) y todas las piezas: las frases, la tarjeta, la placa con logo y el cierre.

## Animaciones de las fotos (lo que pidió revisar la persona)
- **Escena 1, la tarjeta que sale del sobre (0–2,6 s): bien.**
  - El hueco que deja la tarjeta se rellena así: abajo, con el dorso del sobre (azul liso con un filo claro, a la altura de las puntas del sobre); arriba, con la pared desenfocada.
  - Lo revisé cada 0,3 s al 100 % y las dos esquinas al 200 %. No hay costuras, manchas, bordes dobles ni restos de la tarjeta vieja, y el frente del sobre y el moño quedan siempre delante. La tarjeta sube sin deformarse.
  - Único detalle: el dorso es liso y algo más oscuro que el papel texturado del frente. Se ve solo entre 0 y 1,5 s y en el teléfono no se nota.
- **Escena 1, el brillo del moño (0,6–1,0 s):** más que un brillo, deja una banda que vuelve salmón el raso (sugerencia 1).
- **Escena 2, los LED (4,85 y 5,05 s): bien.** A tamaño real se leen como LED que se encienden. Al 400 %, el estado «apagado» deja durante unos 0,15 s una mancha oscura con un anillo de color, que no se percibe. El primero se enciende en medio del fundido (sugerencia 3).
- **Escena 2, los trazos de circuito (5,2–7,4 s): bien.** Son finos, muy tenues (18 %), con un punto en cada punta. Van solo sobre el panel azul, lejos de la cara, y no hay partículas.
- **Escena 2, la cara del chico:** no se tocó. La cámara solo se acerca, con una ampliación máxima del 105 %.
- **Escena 3, la luz de la caja: mal** (cambio 1).
- **Escena 3, la estela:** el pulso que recorre el trazo está bien, pero el tramo derecho del trazo titila «en cuentas» (cambio 2).
- **Escena 3, el brillo en la cinta (9,3–10,6 s):** tiñe el raso de amarillo verdoso (sugerencia 1).
- **Encuadre:** ninguna imagen se estira. La escala es pareja a lo ancho y a lo alto, y arriba y abajo se completa con color liso fundido. Solo el fondo desenfocado de la escena 5 va al 123 %, como dice el guion.

## Cambios requeridos (bloquean la publicación)
1. [00:10.0–00:11.8] **Escena 3: la luz «bajo la tapa» pasa por delante del moño.**
   - Qué pasa: la línea de luz cálida del borde de la tapa (efecto `resplandor` con `forma: "linea"`, de [95, 797] a [612, 797], en el clip `regalo` de `animaciones.json`) se dibuja por delante de la cola izquierda del moño y de la cinta naranja vertical. En la realidad las dos la taparían, así que se lee como una raya pegada encima de la foto. Se ve desde 10,5 s, y sobre todo entre 11,0 y 11,5 s (comparación con el original en `trabajo/rev/caja_vs_original.png`).
   - Qué hacer: limitar la luz al tramo de tapa que no tiene nada delante. A esa altura la cola ocupa aprox. x 140–330 de la foto y la cinta x 345–440, así que el tramo libre va de 445 a 612: `"de": [445, 797], "a": [612, 797]`. Si se quiere, sumar un segundo `resplandor` de [95, 797] a [135, 797]. Bajar `intensidad` de 0,6 a 0,45. También se puede sacar el efecto y dejar solo el resplandor elíptico.
   - Después: correr `animar_foto.py --solo regalo` y `montar.py`, y mirar el cuadro de 11,0 s al 100 %. (responsable: motion)
2. [00:09.3–00:11.8] **Escena 3: el trazo luminoso de la derecha titila «en cuentas».**
   - Qué pasa: el segundo `titilar` del clip `regalo` (zona [880, 180, 1122, 760], `umbral` 0,6) toma el núcleo del trazo naranja como si fueran luces sueltas. Lo parte en perlas blancas con cortes oscuros que parpadean, cuando en el original es una línea continua. Al 100 % se ve como una cadena de partículas de luz, justo lo que la persona pidió evitar. Afecta el tramo de arriba a la derecha, aprox. x 900–1080 y y 720–900 en pantalla (`trabajo/rev/estela_1a1.png`).
   - Qué hacer: achicar la zona a las luces que están debajo del trazo, por ejemplo `"zona": [900, 640, 1122, 760]`, y comprobar que no toque el trazo. Otra opción es sacar ese `titilar`.
   - Después: mirar 10,2 y 11,0 s al 100 %. Se resuelve en el mismo render que el cambio 1. (responsable: motion)
3. [00:19.8–00:24.8] **El cierre no tiene redes ni web.**
   - Qué pasa: el manual los pide siempre (secciones 7 y 13). Muestra solo «Solicitá tu Gift Card», el WhatsApp y las sedes. Es la misma decisión pendiente que en «IA en acción» y «Proyecto Otto».
   - Qué hacer: cuando la persona lo confirme, dejar `redes: "WhatsApp: +54 9 387 544-2676"` en `06-cierre` de `montaje.json` y sumar la cuenta y el sitio a `web`. Por ejemplo: `"Sedes Centro y San Lorenzo Chico · @iita_salta · iita.com.ar"`.
   - Después: volver a renderizar y mirar el cuadro de 0:22. Es probable que `web` pase a dos renglones, y entra sin problema, porque el bloque termina en y ≈ 1240, lejos de la zona de 420 px. (responsable: editor; el dato lo confirma la persona)

Los cambios 1 y 2 se hacen en un solo render. El 3 depende de la persona. Después hay que volver a correr `verificar_video.py` y pasar a la vuelta 2.

## Pendientes ya conocidos (no son hallazgos nuevos, pero mientras sigan abiertos el video no se publica)
- **Música provisoria**: es una versión de «Noche de paz» (Gruber, dominio público) sintetizada en el estudio, y no hay comprobante en la carpeta (manual, sección 10).
  - Si se reemplaza por un piano con licencia, guardar el comprobante en `licencia-musica.txt`.
  - Si se publica esta versión, alcanza con dejar en ese archivo que la obra es de dominio público y la grabación propia.
  - En los dos casos: −14 LUFS y −1 dBTP o menos.
- **Origen y derechos de las tres imágenes**: siguen en `[CONFIRMAR]` en el brief y en el guion. El chico parece generado con IA.
- **Fecha de publicación**: sigue en `[CONFIRMAR]` en el brief, y la campaña es para el 25/12.
- **Aprobación final de la persona**: pendiente en el guion.

## Sugerencias (no bloquean)
1. **Brillo de los moños**, en [00:00.6–00:01.0] (escena 1) y [00:09.3–00:10.6] (escena 3).
   - Qué pasa: el `destello` mezcla en modo trama un blanco cálido sobre el raso (`#FFF1DC`, por defecto). En vez de un brillo deja una banda ancha que vuelve salmón el lazo derecho a los 0,9 s, y amarillo verdoso la cola izquierda y la cinta a los 9,5 s. Al lado del original se nota al 100 %; en el teléfono pasa rápido.
   - Qué hacer: en los dos `destello`, pasar `intensidad` de 0,4 a 0,2 y `ancho` de 80 a 45, y probar un `tono` más cálido, como `"#FFD08A"`. El código acepta `tono` aunque no figura en la ayuda de `animar_foto.py`. Si después el moño de la escena 3 sigue lavado, bajar el `resplandor` elíptico de 0,28 a 0,18.
   - Conviene hacerlo en el mismo render de los cambios 1 y 2. (motion)
2. **Textos que se cruzan con el fundido**, en [00:04.3–00:04.5] y [00:08.6–00:08.9].
   - Qué pasa: a los 4,4 s la frase de la escena 1 todavía se ve a medias sobre la cara del chico que entra, y entre 8,6 y 8,9 s la de la escena 2 queda sobre la caja de regalo. La ayuda de `montar.py` pide que el texto salga antes del fundido.
   - Qué hacer: en `montaje.json`, pasar `sale` de 3,9 a 3,6 en `01-sobre` (se sigue leyendo unos 2,3 s) y de 4,0 a 3,7 en `02-robot` (unos 2,8 s para 8 palabras). (editor)
3. **LED**, en [00:04.85–00:05.05]: el primero se enciende a 4,85 s, en medio del fundido entre las escenas 1 y 2 (4,3–5,0 s), y el parpadeo se pierde. → Pasar `encendido` de 0,55 a 1,0 y de 0,75 a 1,2. Así se encienden a 5,3 y 5,5 s del video, cuando el robot ya se ve entero. (motion)
4. **Fundido entre las escenas 2 y 3**, en [00:08.8–00:09.2]: durante unos 0,4 s la estrella y la bola del árbol de la escena 3 quedan justo sobre el ojo y la mejilla del chico. No es una modificación de la cara, pero es la doble exposición menos feliz del video. → Si a la persona le molesta, bajar ese fundido de 0,7 a 0,4 s (el video pasa a durar 25,1 s). (editor)
5. **Frase principal**, en [00:09.5–00:11.6]: «Esta Navidad, regalá futuro.» es el mensaje del brief y es el texto que menos dura (2,1 s, apenas por encima del mínimo). → Alargar la escena 3 unos 0,4 s (`dur` 3,6 y `sale` 3,0) y correr lo mismo en el desenfoque del clip `regalo` (`inicio` 3,4, `dur` del clip 7,4) y en el `desde` de `04-tarjeta` (3,6). (editor y motion)
6. **Acercamiento de cámara**, en [00:00–00:05] y [00:04.3–00:09.3]: el manual (sección 6) pide entre 5 % y 7 % en toda la toma. El sobre se acerca un 7,9 % (ancho de 1122 a 1040) y el robot un 8,9 % (de 1122 a 1030). → En `sobre`, `hasta.ancho` 1050. En `robot`, `hasta` `{"ancho": 1050, "centro": [595, 735]}`, porque con 600 la cámara se sale 3 px por la derecha. (motion)
7. **Desvíos de las plantillas nuevas que no están anotados**:
   - **`frase`**:
     - El título va en Montserrat **700** a 76 px, o a 66 px si pasa de 40 caracteres. El manual pide ExtraBold 800 de 86 a 98 px en vertical.
     - El antetítulo mide 34 px y tiene un espaciado de 0,24 em; el manual pide 30 px y 0,18 em.
     - Los textos entran con desenfoque.
   - **Largo del título**: «Regalales la oportunidad de imaginar, crear y descubrir.» tiene 8 palabras, y el manual pide títulos de 6 como máximo. Es el texto exacto de la persona y no hay locución, así que se justifica.
   - **`tarjeta-regalo`**:
     - Entre 11,9 y 13,2 s la tarjeta sube 300 px con un giro 3D de 24° y una escala del 82 %. El manual pide movimientos de 20 a 50 px y prohíbe los giros 3D (secciones 1 y 6).
     - Durante ese medio segundo el logo va inclinado con la tarjeta. Se lee como un objeto que entra y no como un logo deformado.
     - Conviene bajar el giro a 8–10°.
   - En todos los casos → anotarlos como excepciones de campaña en «Decisiones y excepciones al manual» del guion, como se hizo con los fundidos, o ajustar las plantillas. (guionista y motion)
8. **Historias**: el manual (sección 7) habla de historias de hasta 15 s por pantalla, y el video dura 24,8 s. Instagram ya admite historias más largas, pero para cumplir el manual se puede cortar en 14,8 s, donde empieza el fundido a la placa. Quedarían dos partes: del sobre a la tarjeta (14,8 s) y la placa con el cierre (10 s). (editor)
9. **Nombre del archivo** (sección 12): renombrarlo a `2026-12-23_navidad-gift-card_9x16.mp4` al subirlo a la carpeta compartida. (editor)
10. **Portada del reel**: el cuadro 0 no tiene texto. Al publicar, elegir uno con frase, por ejemplo el de 3,0 s («Sorprendelos con un regalo diferente.») o el de 10,5 s («Esta Navidad, regalá futuro.»).

## Para validar con una persona
- **Redes y web del cierre** (cambio 3): qué cuenta va (`@iita_salta`, `IITASalta`) y si va `iita.com.ar`, y que la persona acepte sumarlas a los textos exactos que dio. Cuando se confirme, actualizar también CLAUDE.md, el manual y `app/contexto/instituto.md`.
- **Imágenes generadas con IA**, si se confirma:
  - El manual (sección 1) pide mostrar personas reales. Un chico que no existe, presentado como alumno en un aula con un robot, puede leerse como engañoso en una publicidad del instituto. Decidir si se usa igual o se reemplaza por una foto real con autorización de imagen.
  - Meta pide declarar con su etiqueta de IA el video fotorrealista creado o alterado digitalmente. Ver si corresponde activarla al publicar en Instagram y Facebook.
- **Condiciones de la promoción**: el video dice «Promoción especial de Navidad», pero no da vigencia ni condiciones. Confirmar que se puede publicar así y tener la respuesta lista para las consultas por WhatsApp.
- **Cuestiones de gusto** (sugerencias 4 y 5): el fundido sobre la cara del chico y cuánto dura «Esta Navidad, regalá futuro.».

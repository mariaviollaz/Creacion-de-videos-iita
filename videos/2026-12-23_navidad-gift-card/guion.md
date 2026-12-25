# Guion: Navidad, Gift Card para los Talleres de Verano 2027 (v2)

Reel vertical 9:16 para Reels, Historias y WhatsApp, 25 s. Navideño, elegante y emotivo. Sin locución: lo cuentan las frases en pantalla, la música (piano y campanitas) y fundidos suaves entre escenas.

El armado tiene dos partes:
- `animaciones.json`: anima las tres imágenes con `herramientas/animar_foto.py`. Los clips quedan en `trabajo/fondos/`.
- `montaje.json`: arma el video con `herramientas/montar.py`.

| # | Dur. | Imagen y movimiento | Texto en pantalla |
|---|---|---|---|
| 1 | 5 s | Sobre azul con moño naranja (`sobre-con-tarjeta.png`). La cámara se acerca despacio. La tarjeta blanca sube y sale del sobre, titilan las luces del árbol y un brillo cruza el moño. | «Esta Navidad…» (antetítulo) y «Sorprendelos con un regalo diferente.» |
| 2 | 5 s | Chico con su robot (`chico-con-robot.png`). Los LED del robot se encienden con un parpadeo, titilan las luces del árbol del fondo y aparecen trazos de circuito muy suaves en el panel azul. La cámara se acerca al robot. | «Regalales la oportunidad de imaginar, crear y descubrir.» |
| 3 | 3,6 s | Caja de regalo y sobre lacrado junto al árbol (`regalo-caja-y-sobre.png`). Una luz cálida crece desde la caja y se filtra bajo la tapa (solo en el tramo que no tapan el moño ni la cinta). Un pulso de luz recorre la estela hacia el regalo y un brillo suave cruza la cinta. | «Esta Navidad, regalá futuro.» |
| 4 | 3,8 s | La misma toma se desenfoca y oscurece, y sube la Gift Card: blanca, con filete naranja, el logo a color y un brillo que la cruza. | «GIFT CARD IITA» y «Talleres de Verano 2027» (en la tarjeta) |
| 5 | 5,6 s | Luces del árbol desenfocadas, con velo azul noche y el logo en negativo. | «Promoción especial de Navidad» (antetítulo), «Elegí un taller.» y «Nosotros lo convertimos en un regalo especial.» |
| 6 | 4,6 s | Cierre de marca sobre blanco: logo original, franja de cuatro colores. | «Solicitá tu Gift Card», «WhatsApp: +54 9 387 544-2676» y «Sedes Centro y San Lorenzo Chico.» |

Fundidos de 0,5 a 0,8 s entre las escenas 1-2, 2-3, 4-5 y 5-6. Los textos salen antes de cada fundido. Entre la 3 y la 4 no hay corte visible, porque el fondo sigue. La duración de cada escena incluye el fundido.

## Decisiones y excepciones al manual
- **Fundidos entre escenas.** El manual pide corte directo entre tomas. La persona pidió «transiciones suaves y cinematográficas» para este video, así que va como excepción de campaña.
- **Frases centradas** con la plantilla nueva `frase` (Montserrat, antetítulo naranja espaciado y franja IITA). Es más serena que `escena`, para un video emotivo. Se aparta del manual en tres cosas:
  - el título va en Montserrat 700 a 76 px (66 px si es largo), y no en 800 a 86–98 px;
  - el antetítulo va a 34 px con 0,24 em de espaciado;
  - los textos entran con un desenfoque breve.
- **Frase de 8 palabras** («Regalales la oportunidad de imaginar, crear y descubrir.»). El manual pide 6 como máximo, pero es el texto exacto de la persona y no hay locución que compita.
- **Entrada de la tarjeta** (plantilla `tarjeta-regalo`): sube 120 px con una inclinación leve de 8°. El manual pide movimientos de 20 a 50 px y sin giros 3D, pero aquí la revelación de la tarjeta es el centro del video. El logo se ve derecho en cuanto la tarjeta se asienta.
- **Logo**: los PNG oficiales, sin modificar. En la tarjeta y en el cierre va la versión a color sobre blanco, y en la placa la versión en negativo.
- **Encuadre vertical**: las imágenes son 4:5 y se usan a su tamaño real o con un acercamiento de hasta 107 % (el manual pide 5–7 % por toma). Arriba y abajo se completan con un fundido al azul de la pared, sin estirar ni deformar nada. Solo el fondo desenfocado de la escena 5 se amplía al 123 %.

## Lo que se pidió y no se pudo hacer
Sin un generador de video con IA no se puede animar lo que no está en la imagen. Eso deja afuera que la cinta se desate, que el robot se mueva y que el chico cambie de gesto. Las alternativas son de luz y cámara, sin tocar rostros ni formas:
- la tarjeta sube desde adentro del sobre, y lo que queda detrás es el dorso del sobre y la pared;
- un brillo cruza el moño;
- se encienden los LED del robot.

Si el instituto genera esos clips con otra herramienta (por ejemplo, la cinta que se desata), se pueden reemplazar en `animaciones.json` sin rehacer el resto.

## Pendiente antes de publicar
- [ ] [CONFIRMAR: origen de las tres imágenes y si se pueden usar en publicidad.] El chico de la escena 2 parece generado con IA.
- [ ] Música: es provisoria, una versión propia de «Noche de paz» (Franz Gruber, 1818, dominio público) sintetizada en el estudio. No tiene problemas de derechos, pero suena sintética. Para publicar conviene una pista de piano real con licencia.
- [ ] Condiciones de la promoción (vigencia, talleres que incluye, cómo se entrega la Gift Card). No están en el video porque no se dieron.
- [ ] Cierre: la cuenta de Instagram y la web (la misma decisión que en los videos de IA en acción y Proyecto Otto).
- [ ] Fecha de publicación (la campaña apunta al 25/12).
- [ ] Al publicar en Instagram, elegir de portada un cuadro con frase: el de 3 s o el de 10,5 s.
- [ ] Aprobación final de la persona.

## Para promocionarlo
Instagram rechazó la promoción por «baja resolución»: el video había viajado por WhatsApp como video común y llegó comprimido. Para anuncios se usa la versión `salida/2026-12-23_navidad-gift-card-anuncio-9x16.mp4`: 1440×2560, la medida que recomienda Meta para anuncios de reels, y unos 15 Mb/s. Se arma con `montar.py --anuncio`.
- Pasarla al teléfono sin que se comprima. Por WhatsApp, solo como documento.
- En Instagram, activar «Subir con la máxima calidad».
- Publicarla como reel nuevo, o crear el anuncio desde Meta Business Suite subiendo el archivo.

## Texto sugerido para la publicación
> 🎁 Esta Navidad, regalá futuro.
>
> Elegí un taller de verano 2027 y nosotros lo convertimos en una Gift Card para regalar: un regalo para imaginar, crear y descubrir.
>
> ✨ Promoción especial de Navidad
> 📲 Pedí la tuya por WhatsApp: +54 9 387 544-2676
> 📍 Sedes Centro y San Lorenzo Chico
>
> #IITA #Navidad #GiftCard #TalleresDeVerano #Salta

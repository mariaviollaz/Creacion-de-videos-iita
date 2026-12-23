# Guion: Navidad, Gift Card para los Talleres de Verano 2027 (v1)

Reel vertical 9:16 para Reels, Historias y WhatsApp, 24,8 s. Navideño, elegante y emotivo. Sin locución: lo cuentan las frases en pantalla, la música (piano y campanitas) y fundidos suaves entre escenas.

El armado tiene dos partes:
- `animaciones.json`: anima las tres imágenes con `herramientas/animar_foto.py`. Los clips quedan en `trabajo/fondos/`.
- `montaje.json`: arma el video con `herramientas/montar.py`.

| # | Dur. | Imagen y movimiento | Texto en pantalla |
|---|---|---|---|
| 1 | 5 s | Sobre azul con moño naranja (`sobre-con-tarjeta.png`). La cámara se acerca despacio. La tarjeta blanca sube y sale del sobre, titilan las luces del árbol y un brillo cruza el moño. | «Esta Navidad…» (antetítulo) y «Sorprendelos con un regalo diferente.» |
| 2 | 5 s | Chico con su robot (`chico-con-robot.png`). Los LED del robot se encienden con un parpadeo, titilan las luces del árbol del fondo y aparecen trazos de circuito muy suaves en el panel azul. La cámara se acerca al robot. | «Regalales la oportunidad de imaginar, crear y descubrir.» |
| 3 | 3,2 s | Caja de regalo y sobre lacrado junto al árbol (`regalo-caja-y-sobre.png`). Una luz cálida crece desde la caja, se filtra bajo la tapa y un pulso de luz recorre la estela hacia el regalo. Brillo en la cinta. | «Esta Navidad, regalá futuro.» |
| 4 | 3,8 s | La misma toma se desenfoca y oscurece, y sube la Gift Card: blanca, con filete naranja, el logo a color y un brillo que la cruza. | «GIFT CARD IITA» y «Talleres de Verano 2027» (en la tarjeta) |
| 5 | 5,6 s | Luces del árbol desenfocadas, con velo azul noche y el logo en negativo. | «Promoción especial de Navidad» (antetítulo), «Elegí un taller.» y «Nosotros lo convertimos en un regalo especial.» |
| 6 | 5 s | Cierre de marca sobre blanco: logo original, franja de cuatro colores. | «Solicitá tu Gift Card», «WhatsApp: +54 9 387 544-2676» y «Sedes Centro y San Lorenzo Chico.» |

Fundidos de 0,6 a 0,8 s entre las escenas 1-2, 2-3, 4-5 y 5-6. Entre la 3 y la 4 no hay corte visible, porque el fondo sigue. La duración de cada escena incluye el fundido.

## Decisiones y excepciones al manual
- **Fundidos entre escenas.** El manual pide corte directo entre tomas. La persona pidió «transiciones suaves y cinematográficas» para este video, así que va como excepción de campaña.
- **Frases centradas** con la plantilla nueva `frase` (Montserrat, antetítulo naranja espaciado y franja IITA). Es más serena que `escena`, para un video emotivo.
- **Logo**: los PNG oficiales, sin modificar. En la tarjeta y en el cierre va la versión a color sobre blanco, y en la placa la versión en negativo.
- **Encuadre vertical**: las imágenes son 4:5 y se usan a su tamaño real o con un acercamiento de hasta 105 %. Arriba y abajo se completan con un fundido al azul de la pared, sin estirar ni deformar nada. Solo el fondo desenfocado de la escena 5 se amplía al 123 %.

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
- [ ] Aprobación final de la persona.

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

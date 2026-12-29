# Estudio de video del IITA

Este repositorio es el "estudio" donde Claude produce y edita los videos institucionales del IITA (Instituto de Innovación y Tecnología Aplicada, Fundación Innovar, Salta): redes sociales (reels, historias), YouTube y web. El objetivo es que cada video se vea **profesional y reconocible como del instituto**, y que producirlo lleve mucho menos tiempo que hoy.

## Antes de hacer cualquier video

1. Leer [`marca/manual-de-marca.md`](marca/manual-de-marca.md). Es la regla, y por encima de cualquier gusto personal o de cómo se hacían los videos antes.
2. Trabajar siempre dentro de una carpeta `videos/AAAA-MM-DD_tema/` creada desde [`videos/_plantilla/`](videos/_plantilla/). El flujo completo se lanza con la skill **`/nuevo-video`**.
3. **No inventar datos.** Fechas, horarios, requisitos, cupos, nombres y cargos salen del `brief.md` o de lo que diga la persona. Si falta algo, escribir `[CONFIRMAR: …]` y preguntar.

## Agentes

| Agente | Qué hace | Entrega |
|---|---|---|
| [`archivista`](.claude/agents/archivista.md) | Cataloga la biblioteca de medios y propone fotos y clips para cada video | `biblioteca/catalogo.json` |
| [`guionista`](.claude/agents/guionista.md) | Pasa el brief a un guion por escenas: gancho, textos en pantalla, locución, zócalos | `guion.md` (y `montaje.json` si usa la biblioteca) |
| [`motion`](.claude/agents/motion.md) | Renderiza las piezas de marca: intro, placas, zócalos, transiciones y cierre | `trabajo/piezas/` |
| [`editor`](.claude/agents/editor.md) | Arma el video con el material grabado: cortes, subtítulos, audio, versiones 16:9 y 9:16 | `salida/` |
| [`revisor-de-marca`](.claude/agents/revisor-de-marca.md) | Control técnico y de marca. No edita; aprueba o pide cambios | `revision.md` |

El orden es (archivista, si el video usa la biblioteca) → guionista → (aprobación de la persona) → motion → editor → revisor. Si el revisor pide cambios, se corrigen y se vuelve a revisar, hasta 2 vueltas. Después se le consulta a la persona.

## Herramientas del repositorio

| Comando | Para qué |
|---|---|
| `node herramientas/render_plantilla.cjs plantillas/X.html --out Y [--formato 9x16] [--alpha] [--still T] param=valor …` | Renderiza una plantilla de marca a MP4, MOV con transparencia o PNG |
| `python3 herramientas/subtitulos_marca.py in.srt out.ass --formato 16x9` | Convierte subtítulos al estilo de marca (avisa si pasan de 2 líneas) |
| `python3 herramientas/verificar_video.py video.mp4 --hoja hoja.jpg` | Control técnico (resolución, códec, LUFS, picos, negros) y hoja de contactos |
| `python3 herramientas/generar_logos.py marca/logo/iita-logo-original.png marca/logo` | Regenera las variantes del logo |
| `bash ejemplos/muestra-identidad/armar.sh foto.jpg 16x9 /tmp/muestra` | Pieza de muestra completa: **receta de referencia** de FFmpeg para el editor |
| `python3 herramientas/montar.py videos/X/montaje.json [--previa] [--formato 9x16] [--anuncio]` | Arma un video entero desde un montaje (escenas con fotos, clips, placas, transición o fundidos, música y cierre). En los clips, `tapar` borra nombres, precios o patentes. `--anuncio` suma una versión 1440×2560 con mucha tasa de bits para promocionar en Instagram o Facebook |
| `python3 herramientas/animar_foto.py videos/X/animaciones.json [--previa] [--solo id]` | Anima fotos fijas para usarlas de fondo: cámara, luces que titilan, brillos, LED, trazos, una parte que se desliza, desenfoque. No genera contenido nuevo |
| `python3 -I herramientas/catalogar.py escanear \| buscar \| resumen` | Catálogo de la [biblioteca de medios](biblioteca/README.md) |
| `python3 herramientas/musica_provisoria.py --out m.wav --dur 32 [--estilo navidad]` | Música provisoria sin derechos para borradores (no para publicar). `navidad`: piano y campanitas |
| `cd app && npm start` | App web para pedir videos (ver [`app/README.md`](app/README.md)). Sus datos del instituto están en `app/contexto/instituto.md`: si se confirma un dato pendiente, actualizarlo también ahí |

Si la biblioteca está en Google Drive para computadoras, la variable `IITA_MEDIOS` con la ruta de la carpeta hace que `montar.py`, `catalogar.py`, `animar_foto.py` y la app la usen directo. Las rutas del catálogo y los montajes siguen siendo `biblioteca/medios/…`.

Plantillas disponibles en [`plantillas/`](plantillas/): `intro`, `placa`, `escena` (foto o clip con texto), `zocalo`, `transicion`, `cierre`, `frase` (frase centrada y serena, para videos emotivos o de campaña), `tarjeta-regalo` (revelación de una Gift Card con el logo) y `destacados` (de 1 a 4 tarjetas que entran una tras otra: herramientas, horarios, beneficios). Los parámetros están documentados al principio de cada archivo. Funcionan en 16:9 y 9:16.

Requisitos de la computadora: ver [`docs/instalacion.md`](docs/instalacion.md).

## Reglas de trabajo

- **Los videos no van a git.** El material crudo, los intermedios y las salidas quedan en `crudo/`, `trabajo/` y `salida/`, y las fotos y videos de la biblioteca en `biblioteca/medios/` (todo ignorado por `.gitignore`). Se guardan en la carpeta compartida del instituto. En git van los briefs, guiones, montajes, revisiones, el catálogo, las plantillas y las herramientas.
- No modificar `marca/` ni `plantillas/` para un video puntual. Si hace falta una pieza nueva, crear una plantilla nueva que use `marca.css` y documentarla.
- Mirar antes de entregar: después de cada render, generar una hoja de contactos o cuadros sueltos y **revisarlos visualmente**.
- Ante una duda de criterio (qué toma usar, si un dato es correcto, si se puede mostrar a una persona), preguntar en lugar de suponer.
- Personas en cámara: solo con autorización de imagen. Si es un menor y no hay constancia, no se usa la toma.
- Al entregar un video, recordar cómo pasarlo sin que se comprima (WhatsApp solo como documento) y que para promocionarlo va la versión `--anuncio`: ver [`docs/publicar.md`](docs/publicar.md).

## Datos pendientes

Completar con el instituto y después actualizar este archivo, el manual y la plantilla de cierre:

- [x] Nombre completo del instituto: IITA – Instituto de Innovación y Tecnología Aplicada (Fundación Innovar, Salta). Fuente: presentación de oferta académica del director.
- [ ] Lema o frase institucional para la intro y el cierre. Candidato: «Una nueva forma de aprender» (usado en el piloto; confirmar)
- [ ] Cuentas de redes (Instagram, Facebook, YouTube, TikTok) y sitio web para el cierre. El sitio oficial publica iita.com.ar, Instagram @iita_salta, Facebook IITASalta y YouTube @iita-tecnologia-aplicada; falta TikTok y confirmar cuál va en el cierre
- [ ] Trato en los textos: **vos**, **tú** o **usted**. El sitio oficial usa vos, y la app ya escribe así; falta la confirmación formal
- [ ] Logo en vector (SVG, PDF o AI) y manual de marca oficial, si existe
- [ ] Fuente de música con licencia (biblioteca elegida) y voz para locuciones (persona del equipo o voz sintética)
- [ ] Dónde se guardan los videos (carpeta compartida) y quién aprueba antes de publicar. La biblioteca de fotos y videos ya tiene carpeta en Drive: «IITA – Biblioteca de medios» (ver `biblioteca/README.md`); falta compartirla con el equipo

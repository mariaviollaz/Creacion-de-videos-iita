# Estudio de video del IITA

Este repositorio es el "estudio" donde Claude produce y edita los videos institucionales del IITA: redes sociales (reels, historias), YouTube y web. El objetivo es que cada video se vea **profesional y reconocible como del instituto**, y que producirlo lleve mucho menos tiempo que hoy.

## Antes de hacer cualquier video

1. Leer [`marca/manual-de-marca.md`](marca/manual-de-marca.md). Es la regla, y por encima de cualquier gusto personal o de cómo se hacían los videos antes.
2. Trabajar siempre dentro de una carpeta `videos/AAAA-MM-DD_tema/` creada desde [`videos/_plantilla/`](videos/_plantilla/). El flujo completo se lanza con la skill **`/nuevo-video`**.
3. **No inventar datos.** Fechas, horarios, requisitos, cupos, nombres y cargos salen del `brief.md` o de lo que diga la persona. Si falta algo, escribir `[CONFIRMAR: …]` y preguntar.

## Agentes

| Agente | Qué hace | Entrega |
|---|---|---|
| [`guionista`](.claude/agents/guionista.md) | Pasa el brief a un guion por escenas: gancho, textos en pantalla, locución, zócalos | `guion.md` |
| [`motion`](.claude/agents/motion.md) | Renderiza las piezas de marca: intro, placas, zócalos, transiciones y cierre | `trabajo/piezas/` |
| [`editor`](.claude/agents/editor.md) | Arma el video con el material grabado: cortes, subtítulos, audio, versiones 16:9 y 9:16 | `salida/` |
| [`revisor-de-marca`](.claude/agents/revisor-de-marca.md) | Control técnico y de marca. No edita; aprueba o pide cambios | `revision.md` |

El orden es guionista → (aprobación de la persona) → motion → editor → revisor. Si el revisor pide cambios, se corrigen y se vuelve a revisar, hasta 2 vueltas. Después se le consulta a la persona.

## Herramientas del repositorio

| Comando | Para qué |
|---|---|
| `node herramientas/render_plantilla.cjs plantillas/X.html --out Y [--formato 9x16] [--alpha] [--still T] param=valor …` | Renderiza una plantilla de marca a MP4, MOV con transparencia o PNG |
| `python3 herramientas/subtitulos_marca.py in.srt out.ass --formato 16x9` | Convierte subtítulos al estilo de marca (avisa si pasan de 2 líneas) |
| `python3 herramientas/verificar_video.py video.mp4 --hoja hoja.jpg` | Control técnico (resolución, códec, LUFS, picos, negros) y hoja de contactos |
| `python3 herramientas/generar_logos.py marca/logo/iita-logo-original.png marca/logo` | Regenera las variantes del logo |
| `bash ejemplos/muestra-identidad/armar.sh foto.jpg 16x9 /tmp/muestra` | Pieza de muestra completa: **receta de referencia** de FFmpeg para el editor |

Plantillas disponibles en [`plantillas/`](plantillas/): `intro`, `placa`, `zocalo`, `transicion` y `cierre`. Los parámetros están documentados al principio de cada archivo. Funcionan en 16:9 y 9:16.

Requisitos de la computadora: ver [`docs/instalacion.md`](docs/instalacion.md).

## Reglas de trabajo

- **Los videos no van a git.** El material crudo, los intermedios y las salidas quedan en `crudo/`, `trabajo/` y `salida/` (ignorados por `.gitignore`) y se guardan en la carpeta compartida del instituto. En git van los briefs, guiones, revisiones, plantillas y herramientas.
- No modificar `marca/` ni `plantillas/` para un video puntual. Si hace falta una pieza nueva, crear una plantilla nueva que use `marca.css` y documentarla.
- Mirar antes de entregar: después de cada render, generar una hoja de contactos o cuadros sueltos y **revisarlos visualmente**.
- Ante una duda de criterio (qué toma usar, si un dato es correcto, si se puede mostrar a una persona), preguntar en lugar de suponer.
- Personas en cámara: solo con autorización de imagen. Si es un menor y no hay constancia, no se usa la toma.

## Datos pendientes

Completar con el instituto y después actualizar este archivo, el manual y la plantilla de cierre:

- [ ] Nombre completo del instituto
- [ ] Lema o frase institucional (si existe) para la intro
- [ ] Cuentas de redes (Instagram, Facebook, YouTube, TikTok) y sitio web para el cierre
- [ ] Trato en los textos: **vos**, **tú** o **usted**
- [ ] Logo en vector (SVG, PDF o AI) y manual de marca oficial, si existe
- [ ] Fuente de música con licencia (biblioteca elegida) y voz para locuciones (persona del equipo o voz sintética)
- [ ] Dónde se guardan los videos (carpeta compartida) y quién aprueba antes de publicar

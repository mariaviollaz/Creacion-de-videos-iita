# Estudio de video del IITA

Sistema para producir los videos institucionales del IITA con agentes de Claude: más rápido, con calidad profesional y siempre con la misma identidad visual.

![Plantillas de marca en formato horizontal](marca/muestras/plantillas-16x9.jpg)

## Cómo se usa

1. Instalar una vez lo necesario en la computadora: [docs/instalacion.md](docs/instalacion.md).
2. Abrir Claude Code en esta carpeta y escribir **`/nuevo-video`**.
3. Contar qué video hace falta y copiar el material grabado cuando lo pida.
4. Aprobar el guion. Los agentes arman las piezas de marca, editan y revisan.
5. Copiar los videos de `salida/` a la carpeta compartida y publicar.

## Qué hay en el repositorio

| Carpeta | Contenido |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Instrucciones generales para Claude y **datos pendientes** del instituto |
| [`marca/`](marca/) | [Manual de marca para video](marca/manual-de-marca.md), logos, colores, fuentes y muestras |
| [`plantillas/`](plantillas/) | Piezas animadas de marca: intro, placa, zócalo, transición y cierre (16:9 y 9:16) |
| [`herramientas/`](herramientas/) | Renderizar plantillas, subtítulos con estilo de marca, control técnico y variantes del logo |
| [`.claude/agents/`](.claude/agents/) | Los agentes: guionista, motion, editor y revisor de marca |
| [`.claude/skills/nuevo-video/`](.claude/skills/nuevo-video/SKILL.md) | El flujo completo que coordina a los agentes |
| [`videos/`](videos/) | Una carpeta por video (brief, guion, revisión). Los archivos de video no van a git |
| [`ejemplos/`](ejemplos/) | Pieza de muestra que usa todas las plantillas; sirve de receta de referencia |
| [`docs/`](docs/) | Instalación e [investigación de herramientas](docs/investigacion-agentes-video.md) |

## Los agentes

```
brief.md ──► guionista ──► guion.md ──(aprobación)──► motion ──► piezas de marca
                                                     editor ──► salida/ (16:9, 9:16, .srt)
                                                     revisor-de-marca ──► revision.md ──► publicar
```

## Estado

- [x] Kit de marca: colores medidos del logo, variantes del logo, tipografías y manual
- [x] Plantillas animadas probadas en 16:9 y 9:16
- [x] Agentes, flujo `/nuevo-video` y herramientas de control
- [ ] Completar los datos pendientes del instituto (ver [CLAUDE.md](CLAUDE.md#datos-pendientes))
- [ ] Logo en vector
- [ ] Primer video piloto con material real

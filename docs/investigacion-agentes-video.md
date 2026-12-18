# Agentes de Claude para crear y editar los videos del IITA

*Investigación inicial: 18 de diciembre de 2026*

## En resumen

Ya hay muchos repositorios de código abierto que convierten a Claude Code en un editor y productor de video. No hace falta construir agentes desde cero: conviene **combinar dos o tres de estos proyectos** y agregarles lo que ninguno trae, que es **la identidad visual del instituto** (logo, colores, tipografías, tono, música autorizada).

Recomendación para empezar:

| Necesidad | Herramienta recomendada | Por qué |
|---|---|---|
| Editar lo que ya graban (clases, charlas, eventos, entrevistas) | [MakeMyClip/editor](https://github.com/MakeMyClip/editor) o [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | Gratis (MIT), todo en la propia computadora, sin claves de API. Cortan silencios y tomas repetidas, subtitulan, pasan a vertical y nivelan el audio. |
| Crear videos desde cero (anuncios de cursos, inscripciones, placas, intros) | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Licencia Apache 2.0 sin restricciones para instituciones. Funciona con Claude Code y también como conector dentro de Claude. |
| Producción completa de punta a punta | [OpenMontageInc/OpenMontage](https://github.com/OpenMontageInc/OpenMontage) | Tiene flujos ya armados, como "explicador educativo", "talking head", "clips para redes" y "doblaje". Tiene README en español. |

Una prueba independiente sobre 16 de estas skills encontró que **Claude Code sin ninguna skill también produjo un video correcto**. Según esa prueba, una skill aporta valor cuando trae **un estilo, un flujo de trabajo o la capacidad de editar material grabado**. Para el instituto, lo que más va a mejorar la imagen es definir bien la marca y un proceso de revisión, no tanto qué herramienta se elija. ([fuente](https://github.com/zhuyansen/awesome-claude-video-skills#-tested-end-to-end))

---

## Cómo funcionan los "agentes" en Claude Code

En estos repositorios, un agente de video se arma con tres piezas:

- **Skills**: archivos de instrucciones que le enseñan a Claude un oficio, por ejemplo "cómo animar con Remotion" o "cómo subtitular". Se instalan con un comando (`npx skills add ...` o `claude plugin install ...`).
- **Servidores MCP**: herramientas que Claude puede ejecutar, como cortar, subtitular o renderizar. Casi todos usan **FFmpeg** por debajo.
- **Subagentes**: roles con instrucciones propias, definidos en `.claude/agents/*.md` dentro del repositorio. Por ejemplo: guionista, editor o revisor de marca.

Claude coordina las tres piezas: lee el pedido ("hacé un reel de 30 segundos del acto de colación"), elige las herramientas, ejecuta, revisa el resultado y entrega el MP4.

---

## Repositorios revisados

Las estrellas y fechas son del 18/12/2026. Todos tuvieron actividad en los últimos días, salvo los indicados.

### 1. Para editar material grabado

| Repositorio | Licencia | ★ | Qué hace |
|---|---|---|---|
| [MakeMyClip/editor](https://github.com/MakeMyClip/editor) | MIT | 117 | Editor "FFmpeg al que le hablás". Quita silencios y tomas repetidas, edita a partir de la transcripción (Whisper local), agrega subtítulos con estilos de redes, placa con nombre, placa final y zoom en frases clave. Reencuadra a 9:16, 1:1 o 4:5, nivela el audio a -14 LUFS y **exporta proyectos para Premiere, DaVinci Resolve o Final Cut**. Sin nube, sin cuenta, sin IA generativa. Es poco conocido, pero el más enfocado en "charla grabada → video prolijo". |
| [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | MIT | 17.6k | 41 herramientas FFmpeg con servidor MCP: subtítulos animados tipo karaoke, reencuadre a vertical, limpieza de voz, música de fondo que baja sola cuando alguien habla y recorte de muletillas. Verifica su propio resultado (duración, resolución, volumen). No usa GPU ni nube. |
| [pireel/pireel](https://github.com/pireel/pireel) | AGPL-3.0 | 1.6k | Editor con timeline para subtítulos, cortes y B-roll, con exportación a Premiere y DaVinci. Se maneja desde cualquier agente por MCP. |
| [FireRedTeam/FireRed-OpenStoryline](https://github.com/FireRedTeam/FireRed-OpenStoryline) | Apache-2.0 | 3.8k | Agente de edición por lenguaje natural ("dirigir en vez de editar"). Sin cambios desde julio de 2026. |

### 2. Para crear videos desde cero (motion graphics, anuncios, placas)

| Repositorio | Licencia | ★ | Qué hace |
|---|---|---|---|
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Apache-2.0 | 110k | De HeyGen. Arma videos con HTML/CSS y los renderiza a MP4: textos animados, subtítulos dinámicos, gráficos de datos, explicadores, videos a partir de una página web o de un documento. Se puede usar de cuatro formas: estudio web gratuito, app de escritorio, skills para Claude Code (`npx skills add heygen-com/hyperframes`) o **conector dentro de Claude, sin instalar nada** (beta). El plan gratuito alcanza para probar; Pro cuesta USD 25/mes. Lento en la prueba independiente (23 min para 15 s). |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | ver abajo ⚠️ | 9.7k | Skills **oficiales** de Remotion (videos hechos con React): `/remotion-create`, `/remotion-captions`, `/remotion-render`, etc. Es lo más confiable para renderizar. **Ojo con la licencia** (ver la sección de licencias). |
| [digitalsamba/agent-video-toolkit](https://github.com/digitalsamba/agent-video-toolkit) | MIT | — | Antes llamado *claude-code-video-toolkit*. Comandos `/setup` y `/video` que guían todo el proceso: guion → voz en off → imágenes → música → render → publicación en YouTube. Tiene un sistema de **"Brands"** que aplica colores, tipografías y voz de la institución a cada video. Usa modelos abiertos en GPU en la nube (Modal ofrece USD 30/mes gratis). Usa Remotion por debajo. |

### 3. Sistemas completos de producción

| Repositorio | Licencia | ★ | Qué hace |
|---|---|---|---|
| [OpenMontageInc/OpenMontage](https://github.com/OpenMontageInc/OpenMontage) | AGPL-3.0 | 89k | Convierte a Claude Code en un estudio de producción. Tiene más de 10 flujos ya armados. Los más útiles para el instituto: **Animated Explainer** (contenido educativo), **Talking Head** (charlas y entrevistas), **Clip Factory** (sacar varios clips cortos de una grabación larga), **Localization & Dub** (subtitular y doblar a otros idiomas) y **Screen Demo** (tutoriales de software). Investiga el tema en la web antes de escribir el guion, pide aprobación en cada decisión creativa y revisa audio, subtítulos y cuadros antes de entregar. Funciona sin claves de API (voz local Piper, footage libre de Pexels, Archive.org, NASA y Wikimedia). Con claves suma imágenes y video generados por IA, por USD 0,15–3 por video. README en [español](https://github.com/OpenMontageInc/OpenMontage/blob/main/README_es.md). |

### 4. Otros que vale la pena mirar después

- [openfilm/openfilm](https://github.com/openfilm/openfilm) (MIT): le das clips, describís el corte y después ajustás en un timeline.
- [nexu-io/openmotion](https://github.com/nexu-io/openmotion) (Apache-2.0): recrea un video de referencia con el kit de marca propio. Está orientado a la nube.
- [KyaniteLabs/kinocut](https://github.com/KyaniteLabs/kinocut) (Apache-2.0): servidor MCP de FFmpeg con límites de seguridad.
- [AgriciDaniel/claude-shorts](https://github.com/AgriciDaniel/claude-shorts) y [hassancs91/claude-youtube-editor](https://github.com/hassancs91/claude-youtube-editor): de video largo a shorts, y de grabación a YouTube. No los revisé en detalle.

### 5. Índice para seguir explorando

- [zhuyansen/awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills): más de 700 repositorios de skills de video clasificados por tipo (edición, explicadores, shorts, motion graphics), con una calificación de seguridad para cada uno y una prueba comparativa de 16 skills.
- [wilwaldon/Claude-Code-Video-Toolkit](https://github.com/wilwaldon/Claude-Code-Video-Toolkit): lista más chica de skills y servidores MCP para video. Sin actualizar desde febrero de 2026.

---

## ⚠️ Licencias: importante para una institución educativa

1. **Remotion no es gratis automáticamente para instituciones educativas.** Su licencia gratuita cubre a personas, empresas de hasta 3 personas y ONG. Sin embargo, según sus términos, **las instituciones educativas y los organismos públicos necesitan permiso escrito** de Remotion para usar la licencia gratuita. Si no, corresponde una licencia paga (desde USD 25 por usuario por mes). Esto afecta a `remotion-dev/skills`, a `agent-video-toolkit` y a OpenMontage cuando usa Remotion. Antes de usarlo en producción conviene escribir a hi@remotion.dev. ([FAQ de licencia](https://www.remotion.dev/docs/license/faq), [licencia](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md))
2. **HyperFrames (Apache 2.0), MakeMyClip y ffmpeg-skill (MIT) no tienen esa restricción.** Por eso los recomiendo como base.
3. **AGPL-3.0 (OpenMontage, pireel)**: se pueden usar internamente para producir videos, y los videos que salen no quedan alcanzados por la licencia. Las obligaciones aparecen solo si se modifica el software y se lo ofrece como servicio a terceros.
4. **Popularidad no es madurez.** Casi todos estos proyectos nacieron en 2026 y algunos tienen cifras de estrellas sorprendentes. Las skills ejecutan comandos en la computadora, así que conviene instalarlas en una máquina de trabajo, no en una con datos sensibles, y revisar qué instalan.

---

## Propuesta: cómo armar los agentes del instituto

> **Estado:** esta propuesta ya está implementada en el repositorio. Ver el [README](../README.md) y [CLAUDE.md](../CLAUDE.md).

Usar este repositorio como el "estudio" del instituto:

```
Creacion-de-videos-iita/
├── CLAUDE.md                   ← manual de marca para Claude: colores, tipografías, tono,
│                                 cómo se escribe el nombre, firma, formatos de salida
├── marca/                      ← logo (SVG/PNG), fuentes, cortina de entrada y cierre,
│                                 música con licencia, 2-3 videos de referencia que gusten
├── .claude/
│   ├── agents/
│   │   ├── guionista.md        ← de una noticia o curso → guion corto y textos en pantalla
│   │   ├── editor.md           ← material crudo → corte limpio, subtítulos, vertical (MakeMyClip / ffmpeg-skill)
│   │   ├── motion.md           ← placas, intro/cierre, anuncios animados (HyperFrames)
│   │   └── revisor-de-marca.md ← control final: logo, colores, ortografía, subtítulos, volumen
│   └── skills/                 ← skills instaladas de los repos de arriba
└── videos/
    └── 2027-03-inscripciones/  ← un directorio por video: crudo/, guion.md, salida/
```

**Flujo típico:**
material grabado → **editor** (corte + subtítulos) → **motion** (intro, placas y cierre con la marca) → **revisor de marca** → exportación en tres formatos: YouTube 16:9, Reels/TikTok 9:16 y web.

**Dónde se ejecuta:** los videos pesan mucho, así que lo más práctico es correr Claude Code **en una computadora del instituto** (app de escritorio o terminal) con FFmpeg y Node.js 22 o superior instalados. Este repositorio guarda la configuración, los agentes y la marca. Los videos crudos y los finales **no** conviene subirlos a git; es mejor una carpeta compartida (por ejemplo, Google Drive).

---

## Próximos pasos sugeridos

1. **Reunir el kit de marca**: logo en buena calidad, colores (códigos HEX), tipografías, y 2 o 3 videos de otras instituciones que les gusten como referencia.
2. **Elegir un video piloto** chico y real: por ejemplo, un reel de 30–60 s de un evento ya grabado, o un anuncio de inscripción.
3. **Probar dos herramientas con ese piloto**: MakeMyClip o ffmpeg-skill para editar, y HyperFrames para la intro y las placas. Comparar el tiempo y el resultado contra el proceso actual.
4. Con lo aprendido, **escribir el `CLAUDE.md` de marca y los subagentes** en este repositorio.
5. Más adelante, si el volumen lo justifica, automatizar más: generar el video apenas se sube el material a una carpeta, usando el Claude Agent SDK o tareas programadas.

---

### Fuentes

- Búsquedas en GitHub (API de búsqueda de repositorios) y lectura de los README de cada proyecto listado, al 18/12/2026.
- [Remotion: Agent Skills](https://www.remotion.dev/docs/agents/skills) · [Remotion: License FAQ](https://www.remotion.dev/docs/license/faq) · [Licencia de Remotion](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)
- [Awesome Claude Video Skills: prueba de 16 skills](https://github.com/zhuyansen/awesome-claude-video-skills)
- [Claude Code Video Toolkit (wilwaldon)](https://github.com/wilwaldon/Claude-Code-Video-Toolkit) · [How to Use Remotion Agent Skills With Claude Code (Tella)](https://www.tella.com/blog/how-to-use-remotion-agent-skills-with-claude-code)

# Instalación en la computadora del instituto

Los videos pesan mucho, así que conviene trabajar **en una computadora local**: Claude Code (app de escritorio o terminal) con este repositorio clonado y las herramientas de abajo. Se instala una sola vez.

## 1. Programas base

| Programa | Para qué | macOS | Windows |
|---|---|---|---|
| [Claude Code](https://claude.com/claude-code) | Los agentes | App de escritorio o `npm i -g @anthropic-ai/claude-code` | App de escritorio |
| FFmpeg 6 o superior | Cortar, unir, subtitular, exportar | `brew install ffmpeg` | `winget install Gyan.FFmpeg` |
| Node.js 22 o superior | Renderizar las plantillas | `brew install node` | `winget install OpenJS.NodeJS.LTS` |
| Python 3.10 o superior | Subtítulos y controles | `brew install python` | `winget install Python.Python.3.12` |
| Git | Clonar y guardar cambios | viene con Xcode CLT | `winget install Git.Git` |

En Windows, donde los comandos dicen `python3` puede ser `python` o `py`.

## 2. Este repositorio

```bash
git clone https://github.com/mariaviollaz/Creacion-de-videos-iita.git
```

```bash
cd Creacion-de-videos-iita
```

```bash
npm install
```

```bash
npm run instalar-navegador
```

Para comprobar que funciona, renderizá la intro de prueba:

```bash
node herramientas/render_plantilla.cjs plantillas/intro.html --out prueba-intro.mp4
```

Y las fuentes: instalá los `.ttf` de `marca/fuentes/` en el sistema (doble clic → Instalar), para tenerlas también en Canva, Word o Premiere.

## 3. Opcional: skills de video

Suman capacidades a los agentes. Conviene probarlas de a una en un video piloto. Ver [investigacion-agentes-video.md](investigacion-agentes-video.md).

| Skill | Qué agrega | Instalación |
|---|---|---|
| MakeMyClip Editor (MIT) | Quitar silencios y tomas repetidas, editar por transcripción, exportar a Premiere y DaVinci | `npx skills add MakeMyClip/editor` |
| ffmpeg-skill (MIT) | 41 herramientas FFmpeg con verificación: limpieza de voz, reencuadre, subtítulos karaoke | `npx ffmpeg-skill setup` |
| HyperFrames (Apache 2.0) | Animaciones más complejas en HTML | `npx skills add heygen-com/hyperframes` |
| faster-whisper | Transcripción local en español | `pip install faster-whisper` |

Para tener en cuenta:
- **Remotion** pide permiso escrito para uso gratuito en instituciones educativas. No lo instalen sin resolver la licencia.
- Las skills ejecutan comandos en la computadora: instalá solo las de esta lista o las que revise alguien del equipo.

## 4. Uso diario

1. Abrí Claude Code en la carpeta del repositorio.
2. Escribí `/nuevo-video` y contá qué video hace falta.
3. Cuando lo pida, copiá el material grabado a `videos/<carpeta-del-video>/crudo/`.
4. Aprobá el guion, esperá el armado y la revisión, y copiá lo que quede en `salida/` a la carpeta compartida.

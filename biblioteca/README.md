# Biblioteca de medios del IITA

Acá se juntan las fotos y videos del instituto para que los agentes armen piezas promocionales sin tener que pedir material cada vez. La idea: **el equipo sube, el archivista cataloga, los agentes eligen.**

```
biblioteca/
├── medios/                       ← fotos y videos (NO van a git; se sincronizan con la carpeta compartida)
│   ├── 2026-07_robocup-2026-corea/
│   ├── 2026-06_robots-low-battery-messi/
│   └── AAAA-MM_evento-o-tema/
├── miniaturas/                   ← generadas por catalogar.py (no van a git)
├── catalogo.json                 ← qué hay, qué se ve, si se puede publicar (sí va a git)
└── catalogo.md                   ← la misma información para leer
```

## Cómo subir material

1. Crear una carpeta por evento o tema con el formato **`AAAA-MM_tema-corto`**, en minúsculas y con guiones: `2026-03_inicio-de-clases`, `2026-05_taller-arduino`, `institucional_aulas`.
2. Subir los **archivos originales**, tal como salen del teléfono o la cámara. Evitar mandarlos por WhatsApp antes: los comprime y pierden mucha calidad (el video queda en 480 o 576 p y en pantalla grande se ve borroso).
3. Si algo no se puede usar (por ejemplo, hay menores sin autorización), avisar o anotarlo. El catálogo lo registra y los agentes no lo usan.
4. **No cambiar el nombre de las carpetas ni de los archivos una vez catalogados.** El catálogo los reconoce por su ruta: con otro nombre, la app cree que es un archivo nuevo, sin descripción, y da por perdido el anterior. Para corregir un nombre, avisar a Claude, que actualiza el catálogo y los montajes.

Qué sirve más para los videos:
- **Videos cortos (5 a 20 s) con algo que se mueve**: robots funcionando, manos trabajando, pantallas con código, la impresora 3D.
- Fotos horizontales con aire alrededor del tema (se pueden reencuadrar a vertical) y algunas verticales.
- Planos generales del lugar, detalles y caras de estudiantes **con autorización de imagen**.
- Teléfono en 1080p o 4K, a 30 fps, sin zoom digital y con buena luz.

## Dónde vive la biblioteca

La carpeta `medios/` se guarda en Google Drive, en la carpeta **[IITA – Biblioteca de medios](https://drive.google.com/drive/folders/1tvIgVNBTYrm61H4U5ae-m4Apdj-AdIQB)** (id `1tvIgVNBTYrm61H4U5ae-m4Apdj-AdIQB`), con una subcarpeta por evento igual que acá. Para que el equipo suba material, hay que compartirla con quienes corresponda como editores.

Hay dos formas de traerla a la computadora donde trabaja Claude:

- **Recomendada: Google Drive para computadora.** Sincroniza la carpeta compartida y trae los archivos originales, de cualquier tamaño. Las herramientas la usan directo si la variable `IITA_MEDIOS` indica dónde está (por ejemplo, `G:\Mi unidad\IITA – Biblioteca de medios`): no hace falta copiarla a `biblioteca/medios/`, y el catálogo sigue escribiendo las rutas como `biblioteca/medios/…`. La app hace lo mismo ([`docs/app/windows.md`](../docs/app/windows.md)).
- **Desde Claude, con el conector de Google Drive.** Sirve para buscar y bajar archivos sueltos, pero **solo baja archivos de hasta 10 MB**: los videos originales casi nunca entran. En ese caso, Claude te avisa qué archivos faltan para que los copies a mano.

## Catálogo

```bash
python3 -I herramientas/catalogar.py escanear     # mide lo nuevo y genera miniaturas
python3 -I herramientas/catalogar.py resumen      # actualiza catalogo.md
python3 -I herramientas/catalogar.py buscar --tipo video --etiqueta robots --publicables
```

`escanear` mide cada archivo: tamaño, orientación, duración, nitidez, brillo, fecha y calidad (alta, media o baja). Lo que se ve en la imagen lo completa el agente **archivista** después de mirar las miniaturas: descripción, etiquetas, personas, autorización, momentos útiles de cada video y en qué piezas se usó. Al volver a escanear, esos datos se conservan.

**Autorización de imagen** (campo `autorizacion`):
- `si`: se puede publicar.
- `pendiente`: no se publica hasta confirmar. Sirve para borradores internos.
- `no`: no se usa.

## De la biblioteca a un video

Con `/nuevo-video` se puede pedir, por ejemplo: «un reel de 30 s sobre la RoboCup con lo que haya en la biblioteca». El flujo es:

1. El **archivista** busca en el catálogo y propone el material, con lo que falta confirmar.
2. El **guionista** escribe el guion y el `montaje.json` (escenas, textos, fotos o clips, encuadres).
3. `python3 herramientas/montar.py <montaje.json> --previa` arma una hoja con un cuadro por escena para revisar encuadres y textos en segundos.
4. `python3 herramientas/montar.py <montaje.json>` renderiza el video en 9:16 y 16:9, con música, transición de marca y cierre.
5. El **revisor de marca** controla el resultado.

Ejemplo completo: [`videos/2026-12-18_piloto-robocup-2026/`](../videos/2026-12-18_piloto-robocup-2026/).

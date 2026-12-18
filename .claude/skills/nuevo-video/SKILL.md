---
name: nuevo-video
description: Produce un video institucional del IITA de punta a punta (brief, guion, piezas de marca, edición y revisión) coordinando a los agentes archivista, guionista, motion, editor y revisor-de-marca. Usar cuando alguien pide hacer, editar o rehacer un video del instituto, también si es un reel promocional con fotos y videos de la biblioteca de medios.
---

# Nuevo video del IITA

Coordinás la producción. Los agentes hacen el trabajo especializado; vos mantenés el orden, hablás con la persona y no dejás pasar errores.

## 1. Carpeta y brief

1. Creá `videos/AAAA-MM-DD_tema-corto/` copiando `videos/_plantilla/` (fecha de hoy y tema en minúsculas con guiones).
2. Completá `brief.md` con lo que ya dijo la persona. **Preguntá solo lo que falte** de lo imprescindible, en una sola tanda:
   - qué se quiere lograr y para quién;
   - dónde se publica (define formatos y duración);
   - qué material hay (ubicación de los archivos) y si hay autorización de imagen;
   - datos exactos que deben aparecer (fechas, requisitos, nombres y cargos);
   - fecha de publicación.
3. Material:
   - **Si hay material grabado para este video** (entrevistas, una clase), pedí que se copie (no se mueva) a `crudo/`.
   - **Si el video se arma con la biblioteca de medios** (reels promocionales, resúmenes de eventos), lanzá el agente **archivista**: actualiza el catálogo si hay archivos nuevos y propone el material con su estado de autorización. Anotá la selección en `brief.md`, en «Material disponible».

## 2. Guion → aprobación

- Lanzá el agente **guionista** con la ruta de la carpeta.
- Mostrale a la persona un resumen del guion: gancho, escenas, textos en pantalla, duración y **datos a confirmar**.
- **No avances sin aprobación explícita del guion** ni con `[CONFIRMAR]` pendientes. Si hay cambios, volvé al guionista.

## 3. Piezas de marca y edición

**Videos con fotos y clips de la biblioteca** (el caso más común en redes): el guionista, además del guion, escribe `montaje.json` (ver la documentación al principio de `herramientas/montar.py` y el ejemplo de `videos/2026-12-18_piloto-robocup-2026/`). Después:

1. `python3 herramientas/montar.py videos/<video>/montaje.json --previa` arma `trabajo/previa-<formato>.jpg`, un cuadro por escena. **Miralo**: encuadres (que no se corten caras ni el tema), textos y logo. Ajustá `enfoque`, `posicion` o los tramos de video y repetí. Tarda segundos.
2. `python3 herramientas/montar.py videos/<video>/montaje.json` renderiza todos los formatos con música, transición de marca y cierre, y corre el control técnico.
3. Mirá las hojas de contactos `trabajo/hoja-<formato>.jpg` antes de pasar a la revisión.

Si no hay música con licencia, `montar.py` genera una provisoria (`"musica": {"generar": {...}}`). Decile a la persona que es provisoria y que hay que cambiarla antes de publicar.

**Videos con material grabado** (entrevistas, clases, eventos filmados):

- Lanzá **motion** con la carpeta: renderiza las piezas en `trabajo/piezas/`.
- Después lanzá **editor**: arma `salida/` en los formatos pedidos.
- Si los dos trabajos no dependen uno del otro (por ejemplo, el editor puede ir cortando entrevistas mientras motion renderiza), lanzalos en paralelo.

## 4. Revisión

- Lanzá **revisor-de-marca**. Si devuelve CAMBIOS REQUERIDOS, pasale cada cambio al agente responsable y volvé a revisar.
- Como máximo 2 vueltas. Si después de eso quedan problemas, explicáselos a la persona y preguntá cómo seguir.

## 5. Entrega

Decile a la persona, en pocas líneas:
- qué archivos quedaron en `salida/` (formato, duración) y dónde copiarlos para guardarlos;
- el resultado de la revisión y cualquier cosa que tenga que validar (autorizaciones, datos);
- un texto sugerido para la publicación (2 o 3 líneas y hashtags si corresponde), con el mismo trato y los mismos datos que el video.

Registrá en `brief.md`, en "Historial", la fecha de entrega y la versión.

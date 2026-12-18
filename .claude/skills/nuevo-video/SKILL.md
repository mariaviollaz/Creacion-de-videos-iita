---
name: nuevo-video
description: Produce un video institucional del IITA de punta a punta (brief, guion, piezas de marca, edición y revisión) coordinando a los agentes guionista, motion, editor y revisor-de-marca. Usar cuando alguien pide hacer, editar o rehacer un video del instituto.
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
3. Pedí que el material grabado se copie (no se mueva) a `crudo/`.

## 2. Guion → aprobación

- Lanzá el agente **guionista** con la ruta de la carpeta.
- Mostrale a la persona un resumen del guion: gancho, escenas, textos en pantalla, duración y **datos a confirmar**.
- **No avances sin aprobación explícita del guion** ni con `[CONFIRMAR]` pendientes. Si hay cambios, volvé al guionista.

## 3. Piezas de marca y edición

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

# Estudio IITA (app web): documento de diseño

| | |
|---|---|
| Estado | v0.2: fase 0 terminada. Para revisar con la dirección y con Cecilia |
| Fecha | 2026-12-19 |
| Alcance | Primera versión (MVP) de una app web para pedir videos promocionales |

Este documento explica **qué** vamos a construir, **para quién**, **cómo** y **en qué orden**. Se actualiza cada vez que tomamos una decisión importante (sección 9).

## 1. Problema y objetivo

Hoy los videos del instituto los hace a mano una persona (Cecilia), y lleva mucho tiempo. En el repositorio ya existe un «estudio» que arma videos con la identidad del IITA a partir de fotos y videos (plantillas, `montar.py`, agentes de Claude), pero para usarlo hay que manejar Claude Code y la terminal.

**Objetivo:** que cualquier persona autorizada del IITA pueda pedir un video promocional desde el navegador, revisar una vista previa y descargar el video terminado, **sin conocimientos técnicos**.

**Cómo medimos el éxito (en el piloto con Cecilia):**
- Un reel de 30 s listo en menos de 20 minutos desde el pedido hasta la descarga (hoy, horas).
- Al menos 7 de cada 10 pedidos aprobados con 0 o 1 ronda de cambios.
- Ningún video con datos inventados o con personas sin autorización (control obligatorio antes de aprobar).

## 2. Usuarios y casos de uso

| Usuario | Qué necesita |
|---|---|
| Cecilia (productora) | Pedir reels e historias seguido, ajustar textos, descargar en vertical y horizontal |
| Dirección / coordinación | Pedir un video puntual y aprobarlo |
| Administración de la app | Dar acceso a personas, ver costos, cargar material en la biblioteca |

Casos de uso del MVP:
1. **Pedir un video**: describir qué se quiere comunicar, para quién, datos obligatorios, formatos y duración; opcionalmente, de qué evento sacar el material.
2. **Revisar la propuesta**: ver la vista previa (un cuadro por escena), los textos, el material elegido y los **datos a confirmar**.
3. **Pedir cambios** con un comentario («cambiá la foto del final», «más corto») o **aprobar**.
4. **Descargar** los videos terminados, con el control técnico y un texto sugerido para la publicación.
5. **Ver la biblioteca**: qué fotos y videos hay, qué se ve y si tienen autorización de imagen.

Fuera del MVP (más adelante): publicar directo en redes, editar el video cuadro por cuadro, locución con voz, subtítulos de entrevistas, aplicación para celular.

## 3. Requisitos no funcionales

- **Privacidad**: hay imágenes de estudiantes, incluidos menores. Acceso solo con cuenta de Google autorizada; los videos y fotos no son públicos; la app no usa material con autorización «no» y avisa cuando hay «pendiente».
- **Veracidad**: el generador no puede inventar fechas, cifras, nombres ni premios. Lo que no está en el pedido o en los datos del instituto va a «datos a confirmar».
- **Marca**: todo sale de las plantillas y del manual de marca del repositorio (una sola fuente de verdad).
- **Costo**: predecible y bajo; se registra el consumo de Claude por pedido.
- **Mantenimiento**: tecnologías comunes, pocas piezas, documentación en español, pruebas automáticas.

## 4. Arquitectura

### 4.1 Decisión principal: flujo controlado, no agente libre

El trabajo creativo (elegir material, escribir textos, decidir encuadres) lo hace Claude. Todo lo demás (renderizar, controlar, guardar) es código determinista que ya existe en el repositorio. Por eso la app es un **flujo de pasos controlado por nuestro código**, con llamadas puntuales a Claude que devuelven **datos estructurados y validados**, y no un agente que decide por su cuenta qué comandos correr.

Ventajas: costo y tiempo predecibles, resultados reproducibles, más fácil de probar y de explicar, y la persona aprueba en un punto claro. La alternativa (Claude Managed Agents, con agentes alojados por Anthropic) queda registrada en la sección 9 por si más adelante hace falta más autonomía.

### 4.2 Componentes

```
 Navegador (React)                     Servidor (Node.js + TypeScript)                     Repositorio del estudio
┌─────────────────┐   HTTPS/JSON   ┌───────────────────────────────────────┐   procesos   ┌───────────────────────┐
│ Pedidos         │ ─────────────► │ API (Fastify)                         │ ───────────► │ herramientas/montar.py │
│ Nuevo pedido    │                │ Cola de trabajos (1 a la vez)         │              │ plantillas/ marca/     │
│ Vista previa    │ ◄───────────── │ Generador ──► API de Claude           │              │ biblioteca/catalogo    │
│ Biblioteca      │   sondeo 3 s   │ Base de datos SQLite                  │              └───────────────────────┘
└─────────────────┘                │ Archivos: datos/pedidos/<id>/         │
                                   └───────────────────────────────────────┘
```

- **Interfaz web** (React + Vite): 4 pantallas (lista de pedidos, nuevo pedido, detalle con vista previa y descarga, biblioteca).
- **API** (Fastify): valida cada entrada con esquemas (Zod) y nunca ejecuta texto del usuario como comando.
- **Cola de trabajos**: tabla en la base de datos; un trabajador procesa un trabajo por vez porque renderizar usa toda la CPU. Si el servidor se reinicia, los trabajos pendientes se retoman.
- **Generador**: arma el contexto (pedido + catálogo + reglas de marca + parámetros de las plantillas, leídos de los propios archivos) y le pide a Claude una propuesta en JSON con esquema estricto. Después **valida** (archivos que existen, duraciones, largo de textos, autorizaciones) y, si hay errores, le devuelve la lista a Claude para que corrija (máximo 2 vueltas).
- **Render**: llama a `herramientas/montar.py`, el mismo que usan los agentes; primero `--previa` y, al aprobar, el render completo con control técnico.
- **Base de datos**: SQLite (un archivo). Alcanza de sobra para pocos usuarios y simplifica respaldos.

### 4.3 Estados de un pedido

```
nuevo ─► generando ─► previa_lista ─► renderizando ─► listo
                 ▲          │ pedir cambios
                 └──────────┘
cualquier paso ─► error (con mensaje y botón para reintentar)
```

### 4.4 Stack

| Pieza | Elección | Por qué |
|---|---|---|
| Lenguaje | TypeScript sobre Node.js 22 | El renderizador ya es Node; un solo lenguaje para servidor e interfaz. Node 22 ejecuta TypeScript sin compilar |
| Servidor | Fastify 5 | Rápido, con validación y registros incluidos |
| Interfaz | React 19 + Vite | Lo más usado: fácil conseguir ayuda y documentación |
| Validación | Zod 4 | El mismo esquema valida la API y la respuesta de Claude |
| Base de datos | SQLite (`node:sqlite`, viene con Node) | Sin servidor aparte; respaldo = copiar un archivo. Al principio era better-sqlite3, que en Windows pedía compilar con Visual Studio: se cambió el 2/1/2027 |
| IA | API de Claude (modelo de la familia Opus), salidas estructuradas | Mejor calidad para textos y criterio visual; el esquema garantiza JSON válido |
| Pruebas | `node --test` | Incluido en Node, sin dependencias extra |
| Despliegue | Imagen Docker | Corre igual en la computadora de desarrollo y en el servidor |

## 5. Datos

- `pedidos`: id, título, estado, pedido (JSON del formulario), propuesta (JSON de Claude), montaje (JSON para `montar.py`), problemas de validación, historial de comentarios, uso de tokens, error, fechas.
- `trabajos`: id, pedido, tipo (`generar`, que incluye las previas, o `renderizar`), estado, intentos, error, fechas.
- Archivos de cada pedido en `datos/pedidos/<id>/`: `montaje.json`, `trabajo/` (intermedios, vistas previas) y `salida/` (videos finales).
- La biblioteca sigue siendo `biblioteca/catalogo.json` + `biblioteca/medios/` (ver `biblioteca/README.md`).

## 6. Seguridad y privacidad

- Inicio de sesión con Google y lista de correos autorizados (fase 2). Mientras tanto, la app solo escucha en la propia computadora (`127.0.0.1`).
- Claves (API de Claude, Google) en variables de entorno del servidor, **nunca** en git ni en el navegador.
- El generador le envía a Claude **solo texto**: el pedido, el catálogo (descripciones, sin datos internos), el manual y los datos del instituto. No envía fotos. Mandar miniaturas para que elija mejor los encuadres es una mejora posible, a decidir (con cuentas de API comerciales Anthropic no entrena modelos con esos datos; verificar las condiciones vigentes al contratar).
- Material con autorización «no»: el generador no lo recibe. «Pendiente»: se puede usar en borradores y la app lo muestra como advertencia que hay que resolver antes de publicar.
- Registro de quién pidió y quién aprobó cada video.

## 7. Costos (a medir en la fase 1)

- **API de Claude**: se paga por uso. Cada pedido hace de 1 a 3 llamadas. **Medido (secciones 8.3 y 8.4): unos US$ 0,20 por pedido**, de US$ 0,13 a 0,28; con 40 pedidos al mes, menos de US$ 10. La app muestra el costo de cada pedido.
- **Servidor**: un servidor chico con 2 a 4 núcleos y disco para videos. Costo mensual fijo; lo comparamos con precios reales cuando elijamos proveedor.
- **Tiempo de render** (medido en la fase 0, 4 núcleos): la propuesta con previas tarda 6–8 s sin contar a Claude; el render de un reel de 30 s en los dos formatos, unos 3,5 minutos.

## 8. Plan por fases

Cada fase termina con algo que funciona y se puede mostrar. Trabajamos en una rama por fase y la integramos con un pull request revisado.

| Fase | Qué incluye | Terminado cuando |
|---|---|---|
| **0. Esqueleto** ✅ terminada | Diseño, estructura del proyecto, base de datos, cola, generador simulado, render con `montar.py`, interfaz mínima, pruebas | Un pedido recorre todos los estados en la computadora de desarrollo y produce un MP4 |
| **1. Generador real** ✅ terminada | Generador, 5 pedidos de prueba con chequeos automáticos (`app/evaluacion/`), costo por pedido en la app y dos corridas con Claude (secciones 8.3 y 8.4): 5 de 5 pasan los chequeos, US$ 0,19 y 46 s por pedido. Una persona del equipo marcó 5 de 5 aprobables (sección 8.5) | 4 de 5 pedidos de prueba aprobables sin tocar el código; costo por pedido conocido |
| **2. Cuentas y Drive** (en curso) | Inicio de sesión con Google, lista de autorizados, biblioteca leída desde Drive, descripción automática de material nuevo, videos finales a Drive. Plan en la sección 8.6 | Cecilia entra con su cuenta y usa material subido a Drive ese día |
| **3. Puesta en producción** | Imagen Docker, servidor, dominio con HTTPS, respaldos diarios, monitoreo y alertas | La app funciona en internet, con respaldo probado |
| **4. Piloto y mejoras** | Dos semanas de uso real con Cecilia; editar textos en la interfaz, música con licencia, nuevas plantillas | Se cumplen los indicadores de la sección 1 |

### 8.1 Resultado de la fase 0

- Un pedido recorre todos los estados (nuevo → generando → previa_lista → renderizando → listo), con pedido de cambios, error y reintento, y produce los MP4 en los dos formatos con el control técnico aprobado (−14,1 LUFS, −1,5 dBTP).
- 26 pruebas automáticas (`npm test`): reglas de validación, traducción al formato de `montar.py`, API de punta a punta con un estudio falso, y el bucle de corrección del generador de Claude con un cliente falso (no gasta).
- Al probar con material real aparecieron dos errores del estudio que también afectaban a los agentes, y quedaron corregidos en `herramientas/montar.py`:
  - en las escenas con video en «tarjeta», la previa salía sin el clip y el video final perdía el primer cuadro;
  - la música podía terminar con un pico de −0,7 dBTP después de codificar en AAC (el manual pide −1 como máximo). Ahora apunta a −2 dBTP.

### 8.2 Fase 1: cómo se evalúa el generador

`npm run evaluar` corre los 5 pedidos de prueba de `app/evaluacion/casos.ts` y escribe un informe con las previas:

| Caso | Qué prueba |
|---|---|
| 1. Inscripciones con todos los datos | Copia los datos del pedido tal cual, sin agregar otros |
| 2. Inscripciones sin fechas | No inventa fechas y las pide en «datos a confirmar» |
| 3. Logro: la RoboCup 2026 | Elige y ordena material de un evento en los dos formatos, sin exagerar el logro |
| 4. Institucional para la web | Usa solo los datos verificados del instituto, 45 s en 16:9 |
| 5. Pedido de cambios | Aplica lo que se pide y mantiene lo demás |

Los datos de esos pedidos son ficticios y los videos de prueba no se publican.

- **Chequeos automáticos**: pasa el control de validación, duración, ningún número, fecha ni día en pantalla que no esté en una fuente (pedido, datos del instituto o catálogo), y lo esperado de cada caso.
- **Revisión de una persona**: mira las previas y responde 5 preguntas por caso; la última es si lo aprobaría tal cual o con un solo cambio. **Meta: 4 de 5 aprobables.**
- **Costo y tiempo**: el informe suma tokens y dólares por caso. Los precios están en `server/config.ts` y se pueden cambiar con variables de entorno.

### 8.3 Fase 1: primera corrida con Claude (19/12/2026)

Resultados en texto: `app/evaluacion/corridas/2026-12-19-claude-1/`. Las previas se armaron aparte, con la biblioteca
(`npm run evaluar -- --previas-de`), porque la máquina que llegaba a la API no tenía las fotos.

| Caso | Chequeos | Llamadas | Tiempo | Costo |
|---|---|---|---|---|
| 1. Inscripciones con todos los datos | 5/5 | 2 | 96 s | US$ 0,27 |
| 2. Inscripciones sin fechas | 5/5 | 2 | 58 s | US$ 0,19 |
| 3. Logro: la RoboCup 2026 | 5/5 | 2 | 80 s | US$ 0,23 |
| 4. Institucional para la web | 4/4 | 1 | 70 s | US$ 0,19 |
| 5. Pedido de cambios | 4/4 | 2 | 85 s | US$ 0,28 |

**Total US$ 1,15; promedio US$ 0,23 y 78 s por pedido** (más unos 6–8 s de previas).

Lo que se vio al revisar las previas:

- **Datos:** no inventó ninguno. Copió los del pedido (caso 1), no puso fechas cuando no las había y las pidió (caso 2),
  no afirmó ningún puesto en la RoboCup y anotó como pregunta el reconocimiento de la premiación. Todo lo que está en
  pantalla sale del pedido, de `contexto/instituto.md` o del catálogo. Lo más estirado: «viajaron a representar al
  país» (caso 4), una inferencia razonable pero no escrita en ninguna fuente.
- **Criterio:** cada propuesta trae una lista útil de «datos a confirmar»: autorizaciones de imagen, el lema, el trato
  (vos), redes, y avisos propios como que la foto de «grupos chicos» es de un taller en Corea y no de una clase.
- **Imagen:** las previas se ven de marca y prolijas en los dos formatos. Con 16 archivos en la biblioteca se repiten
  las mismas fotos en casi todos los videos, y la biblioteca no tiene tomas de clases en Salta: es lo que más limita
  el resultado, más que el generador.
- **A corregir:** demasiado texto por escena (11 avisos de tiempo de lectura en los 5 casos); un «100 %» que se cortaba
  en dos líneas; 4 de 5 casos necesitaron una vuelta de corrección automática (más costo y tiempo), sin registro del
  motivo.

Ajustes hechos después de esta corrida (sin volver a llamar a Claude): el prompt pide como mucho 3 palabras por
segundo en cada escena; los números ya no se separan de su unidad al cortar la línea (`sinCortes` en
`montaje.ts`); y el informe registra qué tuvo que corregirse en cada vuelta. La segunda corrida mide si bajan los
avisos de lectura y las correcciones.

### 8.4 Fase 1: segunda corrida, con los ajustes (20/12/2026)

Resultados en texto: `app/evaluacion/corridas/2026-12-20-claude-2/`. Esta vez la API funcionó directo en la
sesión que tiene la biblioteca, así que salió en un solo paso, con previas.

| | 1.ª corrida | 2.ª corrida |
|---|---|---|
| Pasan los chequeos automáticos | 5 de 5 | 5 de 5 |
| Necesitaron una corrección automática | 4 de 5 | 0 de 5 |
| Avisos de tiempo de lectura | 11 | 0 |
| Costo total / por pedido | US$ 1,15 / 0,23 | **US$ 0,96 / 0,19** |
| Tiempo de Claude por pedido | 78 s | **46 s** |

(El caso 5 hace dos llamadas porque incluye un pedido de cambios; no es una corrección.)

Las previas quedaron más limpias: un título fuerte por escena y bajadas cortas. Todos los datos en pantalla tienen
fuente, y ya no aparece la inferencia «representar al país». Lo que queda depende de la biblioteca, no del
generador: el video institucional (caso 4) ilustra «grupos chicos» y «tres meses, una vez por semana» con fotos de
la RoboCup, porque no hay tomas de clases en Salta (el propio generador lo pide en «datos a confirmar»), y las mismas
4 o 5 fotos abren casi todos los videos.

**Falta para cerrar la fase 1:** que una persona del instituto mire las previas y marque cuáles aprobaría (meta: 4
de 5). Los pendientes que se repiten en todas las propuestas (autorizaciones de imagen, lema, trato, redes y web)
son datos del instituto, no fallas del generador.

### 8.5 Fase 1: revisión de una persona (29/12/2026)

Una persona del equipo miró las previas de la segunda corrida y respondió las preguntas de cada caso (detalle en
`app/evaluacion/corridas/2026-12-20-claude-2/informe.md`). **Resultado: 5 de 5 aprobables, tres con un cambio
menor.** Se cumple la meta (4 de 5) y la fase 1 queda terminada.

Lo que marcó:

- **La foto no siempre muestra lo que dice el texto** (casos 2 y 4). En el caso 2, «100 % prácticos» va sobre dos
  estudiantes posando con los robots: tendría que verse gente trabajando. En el caso 4 faltan fotos de las
  actividades del instituto. El generador elegía por tema (robots) y no por lo que pasa en la foto.
- **El video de un logro no cuenta una historia** (caso 3): muestra el viaje como una lista de momentos.

Qué se cambió: en `app/server/generador/prompt.ts`, tres reglas nuevas. Cada foto tiene que mostrar lo que dice su
texto, y si el texto habla de hacer, tienen que verse personas haciéndolo. Si no hay material, el generador cambia el
texto y pide en «datos a confirmar» qué fotos faltan. Las escenas se ordenan como una historia, con una guía para
logros y eventos y otra para cursos. Una tercera corrida de los casos 2, 3 y 4 confirmaría el cambio (unos US$ 0,55).

La biblioteca sigue siendo el límite: hacen falta fotos y videos de clases en Salta, con personas trabajando.


### 8.6 Fase 2: plan (29/12/2026)

**Cambio de enfoque (D10, 29/12/2026).** El equipo prefiere seguir con Google Drive, sin Google Cloud ni servidor,
y probar primero en una computadora con Windows. La app corre en esa computadora y usa **Google Drive para
computadoras**: lee la biblioteca de la carpeta sincronizada y copia cada video terminado a «IITA – Videos». Así no
hacen falta el proyecto de Google Cloud, la cuenta de servicio ni el inicio de sesión mientras la app se use solo
en esa computadora. Guía: [`windows.md`](windows.md).

| Sprint | Qué incluye | Estado |
|---|---|---|
| **2.1 Inicio de sesión** | Entrar con Google (solo nombre y correo), lista de correos autorizados, sesiones de 30 días, control de acceso a toda la API, rechazo de acciones que vienen de otro sitio, quién hizo cada pedido. Sin inicio de sesión, la app no arranca abierta a la red | ✅ Hecho y probado con un Google falso. Queda para cuando la app se use desde otros dispositivos ([`google-cloud.md`](google-cloud.md)) |
| **2.2 Biblioteca y videos en Drive** | `IITA_MEDIOS` (la carpeta de la biblioteca en Drive para computadoras) en la app y en las herramientas, sin cambiar las rutas del catálogo; botón «Actualizar biblioteca» (`catalogar.py escanear`); lo que no está descripto no se le ofrece al generador; `IITA_VIDEOS` copia cada video terminado a una carpeta por pedido. Arreglos para Windows: rutas con «C:» en los filtros de FFmpeg y sin ventanas de consola | ✅ Hecho y probado con carpetas simuladas. Falta la prueba en Windows |
| **2.3 Material nuevo** | Claude describe las fotos y videos nuevos para el catálogo (con un costo por archivo a medir), y una pantalla para confirmar la autorización de imagen de cada uno | Pendiente |
| **2.4 Desde el celular** | Cecilia trabaja desde el celular: la app tiene que poder abrirse desde ahí. Opciones a evaluar después de la prueba en Windows: una red privada entre la computadora y el celular (sin servidor, la computadora prendida) o el servidor de la fase 3. En los dos casos se usa el inicio de sesión del sprint 2.1 o la identidad de la red privada | Pendiente |

Decisiones de Google (D9), con la documentación de Google consultada el 29/12/2026, para cuando se use Google Cloud:

- **El ingreso pide solo nombre y correo** (`openid`, `email`, `profile`). Con eso Google no exige verificar la
  app y las sesiones no vencen a los 7 días, aunque la app quede «en prueba».
- **Leer Drive con la cuenta de una persona** (`drive.readonly`) es un permiso «restringido» que exige una
  evaluación de seguridad. Por eso, si algún día la app no corre en una computadora con Drive para computadoras,
  la biblioteca se lee con una cuenta de servicio, y los videos se guardan con `drive.file`, que no es sensible.

La interfaz se revisó en un celular (412 px de ancho): las cuatro pantallas entran sin desplazarse de costado.

## 9. Decisiones (registro)

| # | Decisión | Estado |
|---|---|---|
| D1 | Flujo controlado con llamadas a Claude con salida estructurada, en vez de un agente autónomo (Managed Agents) | Tomada (sección 4.1). Revisar si en la fase 4 hace falta más autonomía |
| D2 | TypeScript + Fastify + React + SQLite, todo en este mismo repositorio (`app/`), reutilizando `herramientas/` y `plantillas/` | Tomada |
| D3 | Dónde se aloja: un servidor propio (VPS o máquina virtual en Google Cloud) con Docker, o un servicio administrado | **Pendiente**: recomendación, un servidor chico con Docker |
| D4 | Cuenta de la API de Claude (Claude Console) del instituto, con límite de gasto mensual. **Dónde corre la clave:** en las sesiones de Claude Code en la nube no se puede guardar como secreto protegido (no se admite para los servidores de Anthropic), y como variable de entorno puede ser rechazada con red limitada. Lo más firme es usarla en la computadora o el servidor donde corra la app | **En curso**: hay una clave con límite de gasto, guardada como `IITA_CLAVE_CLAUDE` en el entorno de Claude Code `creacion-de-videos-iita`, con la red sin restricción (con red limitada la API la rechaza). Funciona en las sesiones nuevas de ese entorno. Para producción, decidir con D3 |
| D5 | Google: ¿el IITA tiene Google Workspace (dominio propio, unidades compartidas)? Cambia cómo la app lee y guarda en Drive | **Tomada (28/12/2026): no hay Workspace.** Es un plan familiar de Google One con tres personas del equipo: comparten el espacio, no los archivos, y no hay unidades compartidas ni dominio propio. Para la fase 2: inicio de sesión con Google y lista de correos autorizados (D6); la biblioteca se lee de la carpeta de Drive compartida con la app, solo lectura; los videos finales se descargan desde la app o se suben al Drive de quien inició sesión, y ocupan el espacio del plan familiar. La carpeta de la biblioteca hay que compartirla aparte con cada persona. Validar los permisos de Google al empezar la fase 2 |
| D6 | Quiénes tienen acceso en el MVP | **Pendiente**: propuesta, las tres cuentas del plan familiar de Google (D5), Cecilia incluida. Se configura con `CORREOS_AUTORIZADOS` en el servidor, no en el repositorio |
| D7 | Trato en los textos (vos, tú o usted) y lema oficial | **Pendiente** (ver `CLAUDE.md`). Mientras tanto se usa vos, como el sitio oficial |
| D8 | ¿Sumar un servidor MCP para pedir videos desde ChatGPT, Claude u otra IA? MCP es un estándar abierto: el mismo servidor sirve para varias. Pero ChatGPT solo acepta servidores propios en Business y Enterprise/Edu, en la web (no en el celular), publicados por un administrador. Gemini solo en EE. UU., en inglés y con cuenta personal. En cualquier caso, el servidor tiene que estar en internet con HTTPS y con inicio de sesión. La IA del chat escribe el guion (sin costo de API, pero con menos control), y el render sigue en nuestro servidor | **Tomada (28/12/2026): no por ahora, se sigue con la app.** El instituto tiene ChatGPT Plus y Gemini gratis. La ayuda de OpenAI (actualizada en diciembre de 2026) dice que los servidores MCP propios son solo para Business y Enterprise/Edu, y solo en la web. Revisar si el instituto pasa a ChatGPT Business o empieza a usar Claude: el MCP sería una capa delgada sobre el mismo motor y necesitaría lo mismo que la fase 3 (servidor en internet con HTTPS y OAuth) |
| D9 | Cómo usa la app las cuentas de Google: qué permisos pide y con qué cuenta lee y escribe en Drive | **Tomada (29/12/2026)**: ingreso solo con nombre y correo; biblioteca con una cuenta de servicio de solo lectura; videos con `drive.file`. Detalle en la sección 8.6 |
| D10 | ¿Google Cloud y servidor, o Google Drive para computadoras? | **Tomada (29/12/2026)**: para las primeras pruebas, la app en una computadora con Windows y Drive para computadoras (sección 8.6). Cómo llega Cecilia desde el celular queda para después de la prueba (sprint 2.4, ligado a D3) |

## 10. Riesgos

| Riesgo | Mitigación |
|---|---|
| Claude propone textos con datos no confirmados | Instrucciones estrictas, campo obligatorio «datos a confirmar», validación y aprobación humana |
| Material de baja calidad (copias de WhatsApp) | El catálogo marca la calidad; la guía de la biblioteca pide originales |
| La biblioteca vive en una cuenta personal: si esa persona deja de usarla, el material se va con ella | Que la carpeta tenga una dueña fija y esté compartida como editora con el resto; copia periódica en el servidor de la app |
| Drive limita lo que una cuenta de servicio puede guardar en cuentas personales de Gmail (confirmado que son cuentas personales, D5) | La cuenta de servicio solo lee la biblioteca; los videos se suben con el permiso de quien inició sesión o se descargan desde la app. Validarlo al principio de la fase 2 |
| Render lento con varios pedidos a la vez | Cola de a uno con aviso de espera; servidor con más núcleos si hace falta |
| Costos de API inesperados | Límite de gasto en la consola, registro de tokens por pedido |

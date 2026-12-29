# Estudio IITA: app web para pedir videos

Una persona del equipo cuenta qué quiere comunicar. La app arma una propuesta con fotos y videos de la
biblioteca, muestra una previa (un cuadro por escena) y, cuando la persona la aprueba, renderiza el video
en 9:16 y 16:9 con las plantillas de marca.

Por qué está hecha así, el plan por fases y las decisiones pendientes: [`docs/app/diseno.md`](../docs/app/diseno.md).

## Requisitos

- Lo mismo que el estudio (FFmpeg, Python con numpy y Pillow, Playwright con Chromium): ver [`docs/instalacion.md`](../docs/instalacion.md).
- **Node.js 22.18 o superior**: corre el TypeScript directo, sin compilar.

```bash
cd app
npm install
```

## Usarla en la computadora

```bash
npm run build      # compila la interfaz (una vez, o después de cambiarla)
npm start          # abre http://127.0.0.1:3001
```

Por defecto usa el **generador simulado**: arma propuestas de prueba sin llamar a Claude y sin costo. Sirve
para probar todo el recorrido (pedido, previa, cambios, render, descarga). La app lo avisa con una franja amarilla.

### Con Claude (fase 1)

Hace falta una clave de la API de Claude de la cuenta del instituto en Claude Console, con un límite de gasto.
La clave va en una variable de entorno de la computadora o del servidor, **nunca** en un archivo del repositorio:

```bash
GENERADOR=claude IITA_CLAVE_CLAUDE=… npm start
```

Cada pedido hace de 1 a 3 llamadas (la primera y hasta 2 correcciones automáticas). La app muestra en el
detalle de cada pedido las llamadas, el tiempo y el costo estimado en dólares.

Antes de usarla, `npm run probar-claude` confirma que la clave funciona sin gastar nada. Si da error de conexión
detrás de un proxy, anteponer `NODE_USE_ENV_PROXY=1` al comando.

## Evaluar el generador

```bash
npm run evaluar                       # generador simulado: prueba el circuito, sin costo
GENERADOR=claude npm run evaluar      # con Claude: 5 pedidos de prueba, cuesta unos pocos dólares
```

Opciones: `-- --casos 1,3` para correr algunos casos, `-- --sin-previas` para no armar previas (no necesita
FFmpeg ni la biblioteca descargada, solo el catálogo). Paso a paso, con la clave y la biblioteca:
[`evaluacion/README.md`](evaluacion/README.md). El informe queda en
`datos/evaluaciones/<fecha>-<generador>/informe.md`. Qué se prueba y cómo se decide si el resultado alcanza:
[`docs/app/diseno.md`](../docs/app/diseno.md#82-fase-1-cómo-se-evalúa-el-generador).

## En Windows, con Google Drive

La forma más simple de probarla con el equipo: la app en una computadora con Windows, leyendo la biblioteca de la
carpeta de Drive y guardando ahí los videos. Paso a paso: [`docs/app/windows.md`](../docs/app/windows.md).

## Con inicio de sesión

Para que otras personas usen la app desde su computadora o su celular, cada una entra con su cuenta de Google y
solo pasan los correos de `CORREOS_AUTORIZADOS`. Preparación de Google, una sola vez:
[`docs/app/google-cloud.md`](../docs/app/google-cloud.md). Después:

```bash
INICIO_SESION=google GOOGLE_CLIENTE_ID=… GOOGLE_CLIENTE_SECRETO=… CORREOS_AUTORIZADOS=… npm start
```

Sin `INICIO_SESION` la app no pide ingreso y solo se abre en la misma computadora.

## Desarrollo

Dos terminales:

```bash
npm run dev        # servidor en :3001, se reinicia al guardar
```

```bash
npm run dev:web    # interfaz en http://localhost:5173, se recarga al guardar
```

Antes de subir cambios:

```bash
npm run typecheck && npm test
```

### Variables de entorno

| Variable | Por defecto | Para qué |
|---|---|---|
| `GENERADOR` | `simulado` | `claude` para usar la API de Claude |
| `IITA_CLAVE_CLAUDE` | — | Clave de la API (solo con `GENERADOR=claude`). Sin ella se usa `ANTHROPIC_API_KEY` o la sesión de `ant auth login` |
| `MODELO_CLAUDE` | el de `server/config.ts` | Modelo que arma las propuestas |
| `PUERTO` | `3001` | Puerto del servidor |
| `HOST` | `127.0.0.1` | Solo esta computadora. Para abrir la app a la red (`0.0.0.0`) hace falta `INICIO_SESION=google`: si no, no arranca |
| `INICIO_SESION` | `desactivado` | `google` para entrar con una cuenta de Google de la lista. Cómo prepararlo: [`docs/app/google-cloud.md`](../docs/app/google-cloud.md) |
| `GOOGLE_CLIENTE_ID`, `GOOGLE_CLIENTE_SECRETO` | — | El cliente de Google para iniciar sesión. El secreto nunca va en el repositorio |
| `CORREOS_AUTORIZADOS` | — | Quiénes pueden entrar, separados por comas. Al sacar un correo, sus sesiones dejan de valer |
| `URL_PUBLICA` | `http://localhost:<PUERTO>` | Dirección con la que se abre la app; con ella se arma la vuelta desde Google |
| `SESION_DIAS` | `30` | Cuántos días dura una sesión |
| `TRUST_PROXY` | — | `1` si la app está detrás de un proxy con HTTPS (fase 3) |
| `DIR_DATOS` | `app/datos` | Base de datos y archivos de cada pedido (no va a git) |
| `PYTHON` | `python3` | En Windows puede ser `python` o `py` |
| `IITA_MEDIOS` | `biblioteca/medios` | Carpeta con las fotos y videos, por ejemplo la de Google Drive para computadoras. El catálogo no cambia: sus rutas siguen diciendo `biblioteca/medios/…`. La usan también `montar.py`, `catalogar.py` y `animar_foto.py` |
| `IITA_VIDEOS` | — | Carpeta donde se copia cada video terminado (una subcarpeta por pedido), por ejemplo «IITA – Videos» en Drive |
| `PRECIO_ENTRADA`, `PRECIO_SALIDA`, `PRECIO_CACHE_LEIDA`, `PRECIO_CACHE_ESCRITA` | los de `server/config.ts` | Dólares por millón de tokens, para estimar el costo |

## Cómo está organizada

```
app/
├── compartido/esquemas.ts   Forma de los datos (pedido, propuesta). La usan la API, la interfaz y Claude
├── contexto/instituto.md    Datos verificados del instituto. Lo único que el generador "sabe" del IITA
├── server/
│   ├── index.ts             Arranque: arma las piezas y escucha
│   ├── rutas.ts             API HTTP
│   ├── sesion.ts            Inicio de sesión con Google, lista de autorizados y control de acceso a /api
│   ├── flujo.ts             Estados de un pedido y qué pasa en cada uno
│   ├── cola.ts              Trabajos de a uno, guardados en la base (sobreviven a un reinicio)
│   ├── estudio.ts           Llama a herramientas/montar.py y verificar_video.py
│   ├── biblioteca.ts        Lee biblioteca/catalogo.json
│   ├── costo.ts             Costo en dólares de las llamadas a Claude
│   ├── pedidos.ts, db.ts    Base de datos SQLite
│   └── generador/
│       ├── claude.ts        Llamada a Claude con salida estructurada y corrección automática
│       ├── simulado.ts      Propuestas de prueba, sin Claude
│       ├── prompt.ts        Qué se le manda a Claude (manual de marca, plantillas, catálogo, pedido)
│       ├── validar.ts       Reglas del manual escritas como código: archivos, duraciones, textos, autorizaciones
│       └── montaje.ts       Propuesta → montaje.json de montar.py
├── evaluacion/              Pedidos de prueba, chequeos, `npm run evaluar` y `npm run probar-claude`
├── web/src/                 Interfaz (React)
└── test/                    Pruebas (node --test)
```

Para agregar o corregir un dato del instituto (lema, redes, cursos), editar `contexto/instituto.md` con la
fuente entre paréntesis. El generador no puede afirmar nada que no esté ahí o en el pedido.

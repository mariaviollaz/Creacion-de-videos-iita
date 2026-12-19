# Evaluación del generador

Cinco pedidos de prueba ([`casos.ts`](casos.ts)) que se le hacen al generador para saber si sus propuestas
alcanzan antes de que el equipo use la app. Los chequeos automáticos están en [`chequeos.ts`](chequeos.ts).
La decisión final (¿es aprobable?) la toma una persona mirando las previas. Método y meta (4 de 5
aprobables): [`docs/app/diseno.md`](../../docs/app/diseno.md#82-fase-1-cómo-se-evalúa-el-generador).

Todos los comandos se corren dentro de `app/`.

## 1. La clave

Se crea en Claude Console («En otro lugar: usa una clave de API»), en la cuenta del instituto, **con un límite
de gasto mensual**. Va en una variable de entorno llamada `IITA_CLAVE_CLAUDE`, nunca en un archivo del
repositorio ni pegada en un chat (si se pegó en un chat, revocarla en Claude Console y crear otra):

- **Sesión de Claude Code en la nube:** en la configuración del entorno (`creacion-de-videos-iita` → Editar →
  variables de entorno), escrita como una línea completa con el nombre, el signo igual y la clave, sin espacios
  ni comillas: `IITA_CLAVE_CLAUDE=sk-ant-…`. Solo la clave, sin el nombre, da error en la línea 1. La toman las
  sesiones que se abren después de guardarla. Se usa este nombre y no `ANTHROPIC_API_KEY` para que Claude Code
  no la tome como su propia clave.
- **Computadora del instituto:** no hace falta crear una clave: `ant auth login` inicia sesión con la cuenta de
  Claude Console desde el navegador (la herramienta `ant` se instala aparte). Si no, definir la variable en la
  terminal antes de correr los comandos.

**Importante:** en las sesiones de Claude Code en la nube con red limitada, la API de Claude rechaza las claves
con «Access restricted by network policy» (403), aunque la clave esté bien. El entorno `creacion-de-videos-iita`
tiene por eso la red sin restricción, y el cambio vale para las sesiones que empiezan después: una sesión que ya
estaba abierta sigue rechazada hasta que se reemplaza su máquina.

## 2. Probar la conexión (gratis)

```bash
npm run probar-claude
```

Confirma que hay credenciales, que la API las acepta y que el modelo está disponible, sin generar nada. Para confirmar
también que la cuenta tiene crédito, `npm run probar-claude -- --mensaje` manda un mensaje mínimo (menos de un
centavo de dólar). Si falla, el mensaje dice qué revisar. Si es un error de conexión detrás de un proxy, anteponer
`NODE_USE_ENV_PROXY=1` al comando.

## 3. La biblioteca

Las previas se arman con las fotos y videos de `biblioteca/medios/`, que no están en git. En una sesión nueva en
la nube esa carpeta está vacía: pedirle a Claude *«traé de Drive los archivos del catálogo que falten»*. Los baja
con el conector de Google Drive de la carpeta «IITA – Biblioteca de medios», usando el `drive_id` de cada entrada de
`biblioteca/catalogo.json`. El conector baja archivos de hasta 10 MB: si alguno no entra, Claude avisa cuál copiar
a mano. En una computadora con Google Drive para computadora, ya están sincronizados.

Si faltan archivos, `npm run evaluar` se detiene antes de gastar y avisa. Para evaluar solo las propuestas, sin
previas, alcanza con el catálogo: agregar `-- --sin-previas`.

## 4. Correr la evaluación

```bash
GENERADOR=claude npm run evaluar
```

Corre los 5 casos de a uno (el último incluye un pedido de cambios). Cada caso tarda unos minutos; en total cuesta
unos pocos dólares (la estimación es de 1 a 3). El costo y el tiempo de cada caso quedan en el informe. Para correr
solo algunos: `-- --casos 1,3`.

El informe queda en `datos/evaluaciones/<fecha>-claude/informe.md`, con la propuesta, los chequeos y las previas
de cada caso.

**En dos partes**, cuando la máquina que llega a la API no tiene la biblioteca (una sesión nueva en la nube):

1. Donde funciona la API: `GENERADOR=claude npm run evaluar -- --sin-previas --salida evaluacion/corridas/<fecha>-<nombre>`,
   y subir esa carpeta a git (son solo textos: propuestas, chequeos, costo y tiempo).
2. Donde está la biblioteca: copiar la carpeta a `datos/evaluaciones/` y correr
   `npm run evaluar -- --previas-de datos/evaluaciones/<fecha>-<nombre>`. Arma las previas y rehace el informe sin
   llamar a Claude.

## 5. Revisar y anotar

1. Mirar las previas de cada caso y responder las preguntas del informe. Marcar «Aprobable» solo si se
   publicaría con cambios menores.
2. Si una propuesta falla por algo que se repite, corregir el prompt (`server/generador/prompt.ts`) o las reglas
   (`server/generador/validar.ts`) y volver a correr esos casos.
3. Anotar el resultado (aprobables, costo y tiempo por pedido, qué se corrigió) en la sección 8.2 de
   `docs/app/diseno.md`. Las previas no van a git; los resultados en texto de una corrida pueden quedar en
   `evaluacion/corridas/` para comparar con las siguientes.

# La app en una computadora con Windows y Google Drive

Así se prueba la app sin servidor y sin Google Cloud. La app corre en una computadora con Windows, que puede ser la del instituto. Lee las fotos y videos de la carpeta de Drive y guarda ahí cada video terminado.

```
Celular o computadora ──► Drive: «IITA – Biblioteca de medios»
                                   │  (Google Drive para computadoras la sincroniza)
                                   ▼
                     La app en Windows ──► Drive: «IITA – Videos»
```

En esta etapa la app se abre **solo en esa computadora**: no pide usuario y no se ve desde el celular. Para usarla desde el celular hay que dar un paso más, que se decide después de esta prueba (sección 8.6 de [`diseno.md`](diseno.md)).

Una persona del equipo instala todo una sola vez, en aproximadamente una hora.

## 1. Programas

Abrir **PowerShell** (menú Inicio → escribir «PowerShell») y correr, de a uno:

```powershell
winget install Git.Git
```

```powershell
winget install OpenJS.NodeJS.LTS
```

```powershell
winget install Python.Python.3.12
```

```powershell
winget install Gyan.FFmpeg
```

Cerrar PowerShell y abrirlo de nuevo, para que encuentre los programas recién instalados. Después:

```powershell
py -m pip install numpy pillow
```

Para comprobar las versiones:

```powershell
node --version; py --version; ffmpeg -version
```

Node tiene que ser 22.18 o superior, y Python, 3.10 o superior.

## 2. El repositorio y la app

```powershell
cd $HOME
```

```powershell
git clone https://github.com/mariaviollaz/Creacion-de-videos-iita.git
```

```powershell
cd Creacion-de-videos-iita
```

```powershell
npm install; npm run instalar-navegador
```

```powershell
cd app; npm install; npm run build
```

No hace falta Visual Studio ni ningún compilador: la app usa la base de datos que viene con Node.

### Para actualizar la app

Cuando haya cambios nuevos (o si `npm install` falló con un error de `better-sqlite3` o de Visual Studio, que era de una versión anterior), cerrar la app (`Ctrl + C`) y, desde la carpeta `Creacion-de-videos-iita`:

```powershell
git checkout -- biblioteca/catalogo.json biblioteca/catalogo.md
```

```powershell
git pull
```

```powershell
cd app; npm install; npm run build
```

El primer comando descarta lo que «Actualizar biblioteca» anotó en el catálogo de esta computadora. Si no, `git pull` se niega a traer el catálogo nuevo, que es el que tiene las descripciones. No se pierde nada: después de abrir la app, tocar otra vez **Actualizar biblioteca** y vuelve a sumar lo que falte.

## 3. Google Drive para computadoras

1. Instalarlo desde <https://www.google.com/drive/download/> y entrar con la cuenta de Google del equipo.
2. Si la carpeta «IITA – Biblioteca de medios» es de otra cuenta, abrir Drive en el navegador, ir a «Compartido conmigo», hacer clic derecho en la carpeta y elegir **Organizar → Agregar acceso directo** en «Mi unidad».
3. En «Mi unidad», crear la carpeta **«IITA – Videos»** para los videos terminados.
4. Hacer que la biblioteca quede guardada también en la computadora, no solo en la nube. Si no, cada video tarda más, porque baja las fotos en el momento:
   - en el Explorador, hacer clic derecho en la carpeta de la biblioteca → **Acceso sin conexión → Disponible sin conexión**;
   - o, en las preferencias de Drive para computadoras, elegir **Duplicar archivos**.
5. Copiar la ruta de las dos carpetas: en el Explorador, clic derecho en la carpeta → **Copiar como ruta de acceso**. Suele ser algo como `G:\Mi unidad\IITA – Biblioteca de medios`.

## 4. Abrir la app

En PowerShell, desde la carpeta `Creacion-de-videos-iita\app`, con las rutas del paso 3:

```powershell
$env:IITA_MEDIOS = "G:\Mi unidad\IITA – Biblioteca de medios"; $env:IITA_VIDEOS = "G:\Mi unidad\IITA – Videos"; $env:PYTHON = "py"; npm start
```

Después, abrir <http://localhost:3001> en el navegador. Para cerrar la app, volver a PowerShell y apretar `Ctrl + C`.

Así como está, la app arma propuestas de prueba con un generador simulado, sin Claude y sin costo. Para usar Claude, ver la sección 6, que además guarda estas variables para que alcance con `npm start`.

## 5. Primera prueba

1. **Biblioteca → Actualizar biblioteca.** La primera vez tarda unos minutos, porque mide cada archivo y arma las miniaturas. Lo que ya estaba descripto conserva su descripción. Lo nuevo aparece como «sin describir» y la app no lo usa hasta que se describa: por ahora lo hace el agente archivista en Claude Code, y más adelante lo hará la app.
2. **Nuevo video**: completar un pedido de prueba y esperar la previa.
3. **Aprobar** y esperar el render, que tarda unos minutos.
4. Revisar que el video quedó en «IITA – Videos», dentro de una carpeta con la fecha y el tema del pedido.

Las herramientas de video se probaron en Windows el 2/1/2027: el primer video salió aprobado en el control técnico. Si algo falla, en el pedido aparece «Detalle técnico»: abrirlo, copiar el texto y pasárselo a Claude.

## 6. Conectar Claude

Con Claude, la app escribe los textos de verdad y elige el material que muestra lo que dice cada escena. Cada propuesta cuesta unos US$0,18, según la evaluación de la fase 1. El costo de cada pedido aparece en su detalle.

1. **Crear la clave.** Entrar a <https://platform.claude.com/keys/api-keys> con la cuenta de Claude Console del instituto, crear una clave llamada «Estudio IITA – Windows» y copiarla, porque se muestra una sola vez. En la configuración de la Console (**Limits**), poner un límite de gasto mensual. Si alguna vez se pegó una clave en un chat, revocarla ahí mismo.
   Otra forma, sin clave, es instalar la herramienta `ant` y correr `ant auth login`. En Windows se instala a mano desde un zip, y la sesión vence cada algunas semanas. Por eso, para esta computadora conviene la clave.
2. **Guardar las variables en Windows**, así no hay que escribirlas cada vez. Ir a menú Inicio, escribir «variables de entorno» y elegir **Editar las variables de entorno de esta cuenta**. En la parte de arriba, tocar **Nueva…** una vez por cada variable:

   | Nombre | Valor |
   |---|---|
   | `IITA_CLAVE_CLAUDE` | la clave (empieza con `sk-ant-`) |
   | `GENERADOR` | `claude` |
   | `IITA_MEDIOS` | la ruta de la biblioteca, por ejemplo `G:\Mi unidad\IITA – Biblioteca de medios` |
   | `IITA_VIDEOS` | la ruta de «IITA – Videos» |
   | `PYTHON` | `py` |

   Tocar **Aceptar**, y después cerrar y volver a abrir PowerShell para que las tome. La clave queda guardada solo en esta cuenta de Windows: nunca va en un archivo del repositorio ni en un chat.
3. **Probar la conexión**, desde `Creacion-de-videos-iita\app`. Esto es gratis:

   ```powershell
   npm run probar-claude
   ```

   Esto cuesta menos de un centavo y confirma que la cuenta tiene crédito:

   ```powershell
   npm run probar-claude -- --mensaje
   ```

4. **Abrir la app** con `npm start`. Ya no tiene que aparecer el aviso de «Modo de prueba».

Para volver al modo de prueba, que no tiene costo, borrar la variable `GENERADOR` o ponerle `simulado`.

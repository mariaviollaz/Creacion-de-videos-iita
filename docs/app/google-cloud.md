# Preparar Google para la app

La app usa Google para dos cosas:

1. **Iniciar sesión**: cada persona del equipo entra con su cuenta de Google. Solo pasan los correos de una lista.
2. **Leer la biblioteca de Drive** (desde el sprint 2.2): la carpeta «IITA – Biblioteca de medios».

Esto lo hace una sola vez una persona del equipo, con la cuenta de Google que es **dueña de la carpeta de la
biblioteca**. Se tarda unos 20 minutos. No cuesta nada: estos servicios de Google son gratuitos para este uso.

> **Los secretos no van en chats ni en el repositorio.** El secreto del cliente (paso 4) y la clave de la
> cuenta de servicio (paso 5) se guardan solo en la computadora o el servidor donde corre la app. Si alguno se
> pegó en un chat o en un archivo del repositorio, borrarlo en Google Cloud y crear otro.

La consola de Google cambia de nombres seguido. Si un menú no se llama exactamente así, buscarlo con la barra de
búsqueda de arriba.

## 1. Crear el proyecto

1. Entrar a <https://console.cloud.google.com> con la cuenta dueña de la biblioteca.
2. Arriba a la izquierda, en el selector de proyectos: **Proyecto nuevo**. Nombre: `Estudio IITA`. Crear y
   seleccionarlo.

## 2. Habilitar la API de Google Drive

Menú **APIs y servicios → Biblioteca**, buscar **Google Drive API** y **Habilitar**. (Hace falta recién en el
sprint 2.2, pero conviene dejarlo listo.)

## 3. Configurar la pantalla de ingreso

Menú **Google Auth Platform** (antes «Pantalla de consentimiento de OAuth») → **Comenzar**:

- **Nombre de la app**: `Estudio IITA`. **Correo de asistencia**: el de la cuenta.
- **Público**: **Externo** (las cuentas son personales, no de Google Workspace).
- **Información de contacto**: el mismo correo. Aceptar y crear.

Después, en **Público** → **Usuarios de prueba**, agregar los correos de las personas que van a usar la app.
Mientras la app esté «en prueba», Google solo deja entrar a esos correos: es una segunda lista, además de la
de la app.

En **Acceso a los datos** no hace falta agregar nada: la app pide solo el nombre y el correo, que no necesitan la
verificación de Google y no vencen a los 7 días.

## 4. Crear el cliente para iniciar sesión

**Google Auth Platform → Clientes → Crear cliente**:

- **Tipo de aplicación**: Aplicación web. **Nombre**: `Estudio IITA`.
- **URI de redireccionamiento autorizados**: agregar la dirección de vuelta de cada lugar donde corra la app:
  - en una computadora: `http://localhost:3001/api/sesion/google/vuelta`
  - en el servidor (fase 3): `https://<dirección del servidor>/api/sesion/google/vuelta`
- Crear. Google muestra el **ID de cliente** y el **secreto del cliente**. **Copiar el secreto en ese momento**:
  puede que Google no lo vuelva a mostrar (si se pierde, se crea otro desde el mismo cliente).

## 5. Crear la cuenta de servicio (para el sprint 2.2)

Es una cuenta de Google de la app, sin persona detrás, que lee la biblioteca.

1. **IAM y administración → Cuentas de servicio → Crear cuenta de servicio**. Nombre: `estudio-biblioteca`.
   No darle ningún rol. Listo.
2. Entrar a la cuenta creada → **Claves → Agregar clave → Crear clave nueva → JSON**. Se descarga un archivo:
   es un secreto. Guardarlo fuera de la carpeta del repositorio.
3. Copiar el correo de la cuenta de servicio (termina en `iam.gserviceaccount.com`).
4. En Google Drive, compartir la carpeta «IITA – Biblioteca de medios» con ese correo como **Lector**.

## 6. Configurar la app

En la computadora o el servidor donde corre la app, definir estas variables de entorno antes de `npm start`:

| Variable | Valor |
|---|---|
| `INICIO_SESION` | `google` |
| `GOOGLE_CLIENTE_ID` | el ID de cliente del paso 4 |
| `GOOGLE_CLIENTE_SECRETO` | el secreto del cliente del paso 4 |
| `CORREOS_AUTORIZADOS` | los correos que pueden entrar, separados por comas |
| `URL_PUBLICA` | la dirección con la que se abre la app: `http://localhost:3001` en una computadora, `https://…` en el servidor |

Para sacar a alguien, quitar su correo de `CORREOS_AUTORIZADOS` y reiniciar la app: sus sesiones dejan de valer
en el momento.

## Problemas comunes

- **«Error 400: redirect_uri_mismatch»**: la dirección de vuelta del paso 4 no coincide con `URL_PUBLICA` +
  `/api/sesion/google/vuelta`. Tienen que ser iguales letra por letra (también `localhost` contra `127.0.0.1`).
- **«Acceso bloqueado: la app no completó el proceso de verificación»**: el correo no está en **Usuarios de
  prueba** (paso 3).
- **La app dice «Esa cuenta de Google no tiene acceso»**: Google aceptó la cuenta, pero el correo no está en
  `CORREOS_AUTORIZADOS`.

# lev-wifi

Portal de registro a la red WiFi de la Unidad Educativa Lev Vygotsky.

La meta es que cada estudiante, docente o administrativo genere su propia
clave WiFi entrando con su cuenta de Google @lev.edu.ec, y que esa clave lo
ponga en la VLAN de su perfil (Básica media, Básica superior, Bachillerato,
Docentes, etc.), donde el FortiGate aplica sus restricciones. Así se deja de
registrar cada MAC a mano en Mist.

El proyecto se construye por fases:

| Fase | Qué es | Estado |
|---|---|---|
| 1. Prueba de claves | Herramienta interna para crear claves en Mist por API y comprobar VLAN, límite de dispositivos y revocación. | Lista (en `/admin/`) |
| **2. Portal del estudiante** | Inicio de sesión con Google, curso según el listado importado, clave personal con rol y VLAN del curso. | **Esta versión** |
| **3. Consola y automatización** | Ficha del estudiante, acciones de TI, registro de equipos y revocación por retiro. | **Esta versión** |
| 4. Portal nuevo | Diseño del mockup: QR, mis dispositivos, guías, solicitudes a TI, política de uso. | Pendiente |

La fase 1 existe para responder una pregunta antes de construir lo demás:
**¿las claves creadas por API funcionan con la suscripción actual de Mist,
sin comprar Access Assurance?** Si la respuesta es sí, el resto es software
propio.

---

## Fase 9: listado de personal (AsistApp), resumen de Personas y cerrar sesión

- **Listado de personal:** en Listado → «Listado de personal (AsistApp)» se sube el Excel de empleados tal como sale de AsistApp. La consola lo lee en el navegador y muestra las reglas cargo y departamento → rol (Docente → Profesor; Rectorado y Directivos → Directivo; el resto → Administrativo; cada regla se puede cambiar o marcar «No importar»). Solo se envían nombre, correo, cargo, departamento, MAC del celular de asistencia y si marca asistencia: **la cédula y el horario no salen del navegador**. Prioridad del rol: asignado a mano > listado de estudiantes > listado de personal > Google.
- **Celular de asistencia:** la MAC de AsistApp se compara con los equipos vistos en la red adicional (LEV_MOVIL): coincide, otro celular o aún no se conecta.
- **Resumen en Personas** con pestañas: Estudiantes (por nivel y por sección), Profesores (por departamento, claves de LEV y LEV_MOVIL), Directivos y administrativos, Todos.
- **Cerrar sesión:** ícono junto al avatar en el portal (celular), en el menú lateral (computadora) y en la consola (cierra la sesión de Cloudflare Access).

## Fase 8: red adicional por rol (celular de asistencia en LEV_MOVIL)

Cada rol del personal puede tener una **red adicional** con su propia clave (sección Roles: SSID, VLAN, rol de Mist y equipos). Configuración inicial:

| Rol | Red LEV | Red adicional |
|---|---|---|
| Profesor | VLAN 30, rol `Profesores`, 4 equipos | LEV_MOVIL, VLAN 30, rol `Asistencia`, 1 equipo |
| Directivo, Administrativo | VLAN y rol a definir | LEV_MOVIL, VLAN 30, rol `Asistencia`, 1 equipo |

- En el portal, el personal ve la tarjeta **Celular de asistencia** con su QR y su clave de LEV_MOVIL, que genera por su cuenta. Las claves nuevas de cada red se cuentan aparte.
- En la ficha, TI puede generar o revocar la clave de la red adicional; bloquear a la persona revoca las dos.
- «Aplicar a las claves activas» actualiza en Mist las claves de las dos redes con los valores de su red.
- La red LEV_MOVIL debe ser Multi-PSK en Mist (lo es).

## Fase 7: personas, roles asignados a mano y pedidos de acceso

En **Personas** de la consola:

- **Todas las personas:** tabla con nombre, correo, rol, curso, VLAN, rol de Mist, origen del rol (Listado, Asignado por TI o Google) y estado de la clave. Filtros por rol, curso, origen y clave; exportación CSV.
- **Registrar persona o cambiar su rol:** correo, nombre, rol y, si es estudiante, nivel y paralelo. El rol asignado a mano manda sobre el listado y sobre Google, y la importación del listado no lo borra. «Quitar» devuelve a la persona a su rol del listado o de Google.
- **Pedidos de acceso:** una cuenta @lev.edu.ec sin rol ve en el portal el formulario «Pide tu acceso a la red» (rol, nivel, paralelo, mensaje). TI lo aprueba (puede corregir rol y curso) o no lo aprueba, con una respuesta que la persona ve en el portal.

Si cambias el rol o el curso de alguien que ya tiene clave, la consola avisa: hay que generarle una clave nueva para que Mist use el rol y la VLAN nuevos.

## Fase 6: estadísticas en la consola

La consola tiene ahora un menú lateral. Arriba, las estadísticas:

- **Resumen:** personas con clave, equipos conectados ahora, claves generadas, equipos registrados y pendientes; equipos conectados durante el día (hoy contra el promedio); claves por día; alertas (equipo distinto al elegido, límite de claves, más de 3 claves en 30 días, cuentas bloqueadas, invitados que vencen hoy); tipo de equipo elegido vs. detectado; resumen por rol; zonas con más equipos.
- **Por roles:** cobertura de cada rol, equipos por hora apilados por rol, sistemas operativos, tabla comparativa y estudiantes por nivel.
- **Específicas:** un curso (o un rol) con mapa de días y horas, zonas y la tabla de personas (eligió, detectado, última conexión, zona, claves). Clic en una fila abre su ficha.
- **Equipos:** historial de equipos (MAC, marca, modelo, tipo, persona, clave, fechas, AP) con búsqueda, filtros y exportación CSV.

Períodos: hoy, 7 días, 30 días o trimestre. Horas en hora de Ecuador.

De dónde salen los datos: cada 15 minutos, al leer los equipos de Mist, se guarda una **muestra** (tabla `muestras`) con cuántos equipos hay conectados por rol y por grupo (el curso de los estudiantes o el rol de Mist del personal). Los gráficos por hora empiezan a llenarse desde que se publica esta versión; las muestras se guardan 90 días. Los equipos de los invitados también entran al historial.

Para ver la consola con datos ficticios en local: `SQLITE=/tmp/lev.db npm run local`, abrir una vez `/admin/` y luego `node pruebas/datos-estadisticas.mjs /tmp/lev.db`.

## Fase 5: roles (Estudiante, Profesor, Directivo, Administrativo, Invitado)

Cada rol se configura en la consola, pestaña **Roles**: VLAN, rol de Mist, equipos por clave y claves nuevas por trimestre. Los estudiantes quedan en **1 equipo** por clave.

| Rol | Cómo se reconoce | VLAN y rol de Mist |
|---|---|---|
| Estudiante | Está en el listado importado | Según el nivel (94 / 96 / 98) y el curso (`2doBGUHonestos`) |
| Profesor, Directivo, Administrativo | Unidad organizativa de su cuenta en Google Workspace | Los del rol |
| Invitado | Pide acceso en `/invitado`; TI aprueba en la pestaña **Invitados** | Los del rol; la clave caduca sola |

- Al cambiar los equipos por clave (o la VLAN y el rol del personal), el botón **Aplicar a las claves activas** lo lleva a Mist para las claves ya creadas.
- Cada hora se revisan en Google las cuentas del personal con clave (cada 12 horas por cuenta): si la cuenta se suspende, se borra o cambia a una unidad sin rol, se revoca su clave.
- Invitados: máximo 3 pedidos por conexión al día; los pedidos sin respuesta caducan a los 7 días; las claves vencidas se borran de Mist; los datos se borran a los 180 días. El invitado sigue su pedido con un enlace privado (`/invitado#t=…`).

### Conexión con Google Workspace (para el personal)

1. En **console.cloud.google.com**: crea (o elige) un proyecto, activa **Admin SDK API**, crea una **cuenta de servicio** sin roles y descarga una **clave JSON**. Anota su **ID único** (Client ID).
2. En **admin.google.com** → Seguridad → Control de acceso y datos → Controles de API → **Delegación de todo el dominio** → Agregar: el ID único y estos dos alcances:
   `https://www.googleapis.com/auth/admin.directory.user.readonly,https://www.googleapis.com/auth/admin.directory.orgunit.readonly`
3. En Cloudflare (Worker `lev-wifi` → Settings → Variables and Secrets), como **Secret**:
   - `GOOGLE_SA_EMAIL`: el `client_email` del JSON
   - `GOOGLE_SA_KEY`: el `private_key` del JSON (completo, con `-----BEGIN PRIVATE KEY-----`)
   - `GOOGLE_ADMIN`: el correo de un administrador del dominio
4. En la consola, pestaña **Roles** → *Ver unidades organizativas* y *Probar con un correo*.

Sin estas variables, solo los estudiantes del listado pueden generar clave.

## Fase 4: portal nuevo del estudiante (según el mockup)

Lo que ve el estudiante en `wifi.lev.edu.ec`:

- **Entrada** con Google, los 3 pasos y el aviso de que la clave es personal.
- **Primera vez**: resumen de la política de uso. Debe aceptarla antes de recibir su clave (se guarda en `aceptaciones` con la versión de `worker/politica.js`). Si la política cambia de versión, se le vuelve a pedir.
- **Mi WiFi**: código QR (se escanea con la cámara y conecta solo), clave con *Mostrar/Copiar*, equipos conectados de 2 y claves nuevas libres.
- **Equipos**: sus dispositivos (tipo, marca, modelo, sistema y zona del AP) y los de su clave anterior.
- **Guías** por sistema: Android, iPhone, Windows, Mac y Chromebook.
- **Ayuda**: generar clave nueva (con motivo) y *Escribir a TI* (no me conecto, necesito otra clave, perdí mi equipo, otro). Máximo 3 mensajes pendientes.
- **Mi cuenta**: historial de claves y estado de la política.

En la consola (`/admin/`, pestaña Estudiantes):

- **Mensajes de estudiantes**: los pendientes con respuesta. *Aprobar y dar 1 clave extra* (si pidió otra clave) suma un extra al estudiante; *Marcar como resuelta* o *No aprobar* para lo demás. El estudiante ve la respuesta en su portal.
- **Aviso para estudiantes**: un texto corto que aparece arriba en *Mi WiFi* (mantenimientos, cortes). Vacío = sin aviso.

La política de uso de `worker/politica.js` es un **borrador**: revísenla con rectoría antes de abrir el portal. Si cambian el texto de fondo, suban `VERSION` para que todos la acepten de nuevo.

El build de Cloudflare ahora corre `npm install` (usa `qrcode-generator`) y sirve `public/` (fuente Sora y logo).

## Fase 3: consola de TI (`/admin/`)

La consola tiene tres pestañas:

- **Estudiantes**: buscador (por nombre, correo o curso, sin importar tildes) y
  ficha de cada estudiante con su curso, rol y VLAN, la clave activa (se puede
  ver), cuántas claves nuevas lleva, los **equipos que usaron su clave** (MAC,
  marca, modelo, sistema, último AP, primera y última vez) y su actividad.
  Acciones:
  - **Generar clave (TI)**: crea o reemplaza su clave y la muestra para
    entregársela. No cuenta para su límite.
  - **Dar 1 clave extra**: le suma una clave nueva al límite de los 90 días.
  - **Revocar clave**: la borra en Mist; sus equipos se desconectan.
  - **Bloquear / Desbloquear acceso**: revoca su clave y le impide generar otra.
- **Listado**: importación del Excel. Si hay cuentas con clave que ya no están
  en el listado (retiros), avisa y permite revocarlas al momento.
- **Claves y pruebas**: la herramienta de la fase 1 y la tabla de claves.

### Tareas automáticas (Cron Triggers)

- **Cada 15 minutos**: lee de Mist los clientes conectados y guarda en D1 qué
  equipos usan cada clave del portal (solo esas). El botón «Actualizar
  equipos desde Mist» hace lo mismo al momento.
- **Cada hora**: revoca las claves de quienes ya no están en el listado (12 por
  ejecución, para no pasar los límites del plan gratuito) y borra los
  registros de equipos con más de 180 días.

---

## Fase 2: portal del estudiante

| Dirección | Quién | Para qué |
|---|---|---|
| `https://wifi.lev.edu.ec/` | Estudiantes (Google @lev.edu.ec) | Ver o generar su clave WiFi |
| `https://wifi.lev.edu.ec/admin/` | TI (Cloudflare Access) | Importar el listado, probar claves, ver todas las claves del sitio |

### Cómo funciona

1. TI importa el listado de estudiantes (Excel con `NIVEL`, `PARALELO_NOMBRE`,
   `ESTUDIANTE`, `CORREO`) desde la consola. Se guarda en D1 como
   correo → nivel y paralelo. Cada importación reemplaza el listado completo.
2. El estudiante entra con Google. El portal busca su correo en el listado y
   muestra su curso, por ejemplo «2do BGU · Honestos».
3. Al generar su clave, el portal crea en Mist (red `MIST_SSID`):

| Campo en Mist | Valor |
|---|---|
| Nombre de clave | Nombre de la cuenta de Google |
| Email | Correo de Google |
| Frase de contraseña | Generada por el portal (una palabra y cuatro dígitos, p. ej. `ceibo4821`) |
| Uso | Múltiples usuarios, con máximo `MAX_DISPOSITIVOS` (2 por defecto) |
| ID de VLAN | La del nivel (tabla de abajo) |
| Rol | Grado + nivel + paralelo, sin espacios, tildes ni ñ: `2doBGUHonestos` |

4. Si pide una clave nueva, la anterior se borra en Mist y deja de funcionar
   en todos sus equipos. Hay un máximo de `LIMITE_CLAVES` (3 por defecto)
   claves nuevas cada 90 días; después debe acercarse a TI.

### Niveles habilitados y VLAN

Definidos en `worker/reglas.js`:

| Nivel | VLAN | Ejemplo de rol |
|---|---|---|
| 7mo EGB | 94 | `7moEGBResponsables` |
| 8vo, 9no y 10mo EGB | 96 | `10moEGBPositivos` |
| 1ro, 2do y 3ro BGU | 98 | `2doBGUHonestos` |

Los demás niveles ven un mensaje para acercarse a TI y no pueden generar clave.

### Puesta en marcha de la fase 2

1. **Base de datos.** Cloudflare → *Storage & Databases* → *D1* → *Create* →
   nombre `lev-wifi`. Copia el *Database ID* y pégalo en `wrangler.jsonc`
   (`"database_id"`).
2. **Cliente OAuth de Google.** En Google Cloud → *APIs y servicios* →
   *Credenciales*, abre el cliente OAuth que ya usa Lev Link (o crea uno nuevo,
   tipo *Aplicación web*, pantalla de consentimiento *Interna*) y agrega el URI
   de redirección `https://wifi.lev.edu.ec/auth/callback`.
3. **Secretos del Worker** (Settings → Variables and Secrets, tipo *Secret*):
   `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `SESSION_SECRET` (una cadena
   aleatoria de 48 caracteres o más).
4. **Opcionales** (tipo *Text*): `MAX_DISPOSITIVOS` (por defecto 2) y
   `LIMITE_CLAVES` (por defecto 3).
5. **Cloudflare Access solo para la consola.** Edita la aplicación de Access
   *Lev WiFi* y en el dominio agrega la ruta `admin` (queda
   `wifi.lev.edu.ec/admin`). Así los estudiantes pueden entrar a la página
   principal y la consola sigue protegida. **Hazlo solo cuando el portal esté
   probado**: mientras Access cubra todo el dominio, solo TI puede entrar.
6. Entra a `/admin/`, importa el listado y prueba el portal con una cuenta de
   estudiante que esté en el listado.

### Datos personales

El listado (nombres y correos de menores) **no se sube al repositorio**: se
carga solo desde la consola, directo a D1. D1 guarda el listado, el ID de cada
clave en Mist, su motivo y un registro de eventos. **Las frases de contraseña
no se guardan en D1**: el portal las lee de Mist cuando el estudiante las pide.

---

## Fase 1: herramienta de prueba (ahora en `/admin/`)

Una página protegida con Cloudflare Access (solo administradores) que:

- crea claves Multi-PSK en Mist para la red indicada en `MIST_SSID` (hoy
  **`LEV`**, que ya es Multi-PSK), con VLAN, máximo de dispositivos y vigencia
  (por defecto 48 horas, para que no queden claves olvidadas);
- lista esas claves de prueba y permite borrarlas;
- muestra los dispositivos conectados con ellas: qué clave usan, en qué VLAN
  cayeron, su IP y qué equipo detecta Mist (fabricante, modelo, sistema).

Por seguridad, **solo ve y borra claves cuyo nombre empieza con `prueba-`**
(las que crea ella misma). Las claves reales de estudiantes y personal no se
listan ni se pueden borrar desde aquí, y sus dispositivos no aparecen.

### Archivos

- `worker/index.js`: rutas (portal, `/auth`, `/api`, `/admin`).
- `worker/reglas.js`: niveles habilitados, VLAN, armado del rol y límites.
- `worker/auth.js`: inicio de sesión con Google (basado en Lev Link).
- `worker/estudiante.js`: API del portal (`/api/yo`, `/api/mi-clave`).
- `worker/portal.js`: página del estudiante.
- `worker/admin.js`: API de la consola (listado, claves, clientes).
- `worker/pagina.js`: página de la consola, con el lector de Excel.
- `worker/acceso.js`: verifica la firma del token de Cloudflare Access.
- `worker/mist.js`: llamadas a la API de Mist.
- `worker/db.js`: tablas de D1.
- `worker/clave.js`: generador de claves (una palabra y cuatro dígitos).
- `pruebas/servidor-local.mjs`: prueba local con Access, Mist y D1 simulados.

---

## Puesta en marcha (todo desde las consolas web)

### 1. En Mist: la red y los datos de la API

1. La red **`LEV`** ya es Multi-PSK. Revisa en su configuración de seguridad si
   las claves están **en la nube de Mist** (Cloud PSK: se ven en
   Organization → Pre-Shared Keys) o **locales** (escritas dentro de la WLAN).
   La herramienta crea claves **en la nube**; si la red solo usa claves
   locales, avísalo antes de probar.
2. VLAN: la WLAN debe poder asignar varias VLAN (etiquetada o dinámica) e
   incluir las VLAN de prueba, por ejemplo la de Básica superior y la de
   Bachillerato.
3. Anota los datos:
   - **ID de la organización**: Organization → Settings.
   - **ID del sitio**: Organization → Site Configuration → el sitio (también
     aparece en la dirección del navegador).
   - **Servidor de la API**: la dirección con la que entras a Mist cambiando
     `manage` por `api`. Ejemplo: `manage.mist.com` → `https://api.mist.com`;
     `manage.gc1.mist.com` → `https://api.gc1.mist.com`.
4. Crea un **token de API**. La organización de Mist la administra el
   proveedor, así que lo normal es tener permisos solo sobre el sitio. Por eso
   las claves se crean **a nivel de sitio** y el token se crea desde tu
   propia cuenta: menú de tu usuario (arriba a la derecha) → **Mi cuenta**
   → **Token de API** → **Crear token**. Ese token tiene los mismos permisos
   que tu cuenta, que debe ser al menos **Network Admin** (o Super User) del
   sitio. Copia el token: Mist lo muestra una sola vez.

### 2. En Cloudflare: el Worker

1. **Workers & Pages → Create → Import a repository** → `ticslev/lev-wifi`.
   Nombre del Worker: `lev-wifi`.
2. **Settings → Domains & Routes**:
   - agrega el dominio personalizado **`wifi.lev.edu.ec`**;
   - **desactiva** `workers.dev` y las *Preview URLs* (la herramienta solo
     debe responder en el dominio protegido por Access).
3. **Settings → Variables and Secrets**:

| Nombre | Tipo | Valor |
|---|---|---|
| `MIST_TOKEN` | **Secret** | el token de API de Mist |
| `MIST_API` | Text | p. ej. `https://api.mist.com` (ya viene en `wrangler.jsonc`) |
| `MIST_ORG_ID` | Text | ID de la organización |
| `MIST_SITE_ID` | Text | ID del sitio |
| `MIST_SSID` | Text | `LEV` (exactamente como en Mist) |
| `ACCESS_TEAM` | Text | dominio del equipo de Zero Trust, p. ej. `lev.cloudflareaccess.com` |
| `ACCESS_AUD` | Text | el *AUD tag* de la aplicación de Access (paso 3) |
| `ADMINS` | Text | correos autorizados, separados por comas |

### 3. En Cloudflare: proteger con Access

1. **Zero Trust → Access → Applications → Add an application → Self-hosted**.
2. Dominio: `wifi.lev.edu.ec`.
3. Política **Allow** → *Emails* → tu correo (y el de quien vaya a probar).
4. Método de inicio de sesión: Google Workspace si ya está configurado en Zero
   Trust; si no, *One-time PIN* (te llega un código al correo).
5. Guarda y copia el **Application Audience (AUD) Tag** a la variable
   `ACCESS_AUD`. El dominio del equipo está en Zero Trust → Settings.

El Worker comprueba la firma del token de Access en cada pedido, así que
aunque alguien llegara por otra ruta no podría entrar.

---

## Plan de pruebas

Entra a `https://wifi.lev.edu.ec/admin/` y:

1. Crea la **clave A**: VLAN de Básica superior, máximo **1** dispositivo.
   Conecta un celular a `LEV` con esa clave (si ya estaba conectado, olvida
   la red primero).
   - En la sección 3 debe aparecer con la clave A y esa VLAN.
   - En el FortiGate, el equipo debe recibir IP de esa VLAN y su perfil de
     filtrado.
2. Con la misma **clave A**, conecta un segundo equipo: **debe ser rechazado**.
3. Crea la **clave B**: VLAN de Bachillerato, máximo **2**. Conecta dos equipos:
   ambos deben caer en la VLAN de Bachillerato.
4. **Borra la clave A**: el celular no debe poder volver a conectarse (puede
   tardar unos minutos si ya estaba conectado; prueba olvidando la red y
   reconectando).
5. Anota qué muestra Mist de cada equipo: fabricante, modelo, sistema.

| Prueba | Resultado esperado | ¿Cumple? |
|---|---|---|
| Clave → VLAN correcta | Sí | |
| Perfil del FortiGate aplicado | Sí | |
| Límite de dispositivos | Rechaza el excedente | |
| Revocación al borrar | No vuelve a conectar | |
| Identificación del equipo | Fabricante / modelo / SO | |

Con estos resultados se decide si seguimos con la fase 2 sin Access Assurance.

---

## Prueba local (sin Mist ni Cloudflare)

Con Node 18 o superior:

```
node pruebas/servidor-local.mjs
```

Necesita Node 22.5 o superior (usa SQLite para imitar D1). Abre
`http://localhost:4325/admin/` para la consola y `http://localhost:4325/` para
el portal: «Continuar con Google» entra directo como `DEV_EMAIL`
(`estudiante.prueba@lev.edu.ec` por defecto), que debe estar en el listado
importado. Usa datos simulados; no se conecta a ningún servicio real.

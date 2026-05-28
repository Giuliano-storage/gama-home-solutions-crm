# Gama Home Solutions - Setup

Nombre recomendado del repositorio: `gama-home-solutions-crm`.

Guia rapida para correrlo en Mac y abrirlo desde iPhone: `docs/run-local.md`.

## Objetivo

Esta aplicacion usa el frontend custom ubicado en `client/custom/gama-home-solutions` y entidades reales de EspoCRM definidas en `custom/Espo/Custom/Resources`.

La app ya no usa `localStorage` para datos de negocio. Los registros se cargan y guardan por REST API contra EspoCRM.

## Dependencias

- PHP 8.3 a 8.5.
- MySQL 8+ / MariaDB 10.3+ / PostgreSQL 15+.
- Node.js 20+ si vas a reconstruir assets de EspoCRM.
- Un servidor web compatible con EspoCRM.

## Instalar backend EspoCRM en Mac

Instala herramientas base con Homebrew:

```bash
brew install php composer mysql httpd
brew services start mysql
brew services start php
brew services start httpd
```

1. Instala dependencias PHP:

```bash
composer install
```

2. Crea la base de datos local:

```bash
mysql -u root
```

```sql
CREATE DATABASE espocrm_gama CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'espocrm'@'localhost' IDENTIFIED BY 'CAMBIA_ESTE_PASSWORD_LOCAL';
GRANT ALL PRIVILEGES ON espocrm_gama.* TO 'espocrm'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

3. Configura Apache para servir este proyecto en `http://localhost:8080`.

El `DocumentRoot` debe apuntar a la raiz del repo y `AllowOverride` debe estar en `All`.

4. Abre el instalador:

```text
http://localhost:8080/install/
```

Usa:

```text
Host: localhost
Database Name: espocrm_gama
Username: espocrm
Password: CAMBIA_ESTE_PASSWORD_LOCAL
```

5. Rebuild/clear cache despues de instalar y agregar entidades custom:

```bash
php clear_cache.php
php rebuild.php
```

Si el comando `rebuild.php` no esta disponible en tu distribucion local, usa el panel de Administracion de EspoCRM para limpiar cache y reconstruir metadata.

## Entidades creadas

Para evitar conflictos con entidades internas existentes como `Lead` y `Job`, las entidades reales usan prefijo `Gama`:

- `GamaClient`
- `GamaLead`
- `GamaJob`
- `GamaEstimate`
- `GamaAppointment`
- `GamaExpense`
- `GamaPhoto`

Labels visibles:

- Clients
- Leads
- Jobs
- Estimates
- Appointments
- Expenses
- Photos

## Relaciones

`GamaClient`

- `leads` -> `GamaLead`
- `jobs` -> `GamaJob`
- `estimates` -> `GamaEstimate`
- `appointments` -> `GamaAppointment`

`GamaJob`

- `photos` -> `GamaPhoto`
- `expenses` -> `GamaExpense`
- `estimates` -> `GamaEstimate`

## Endpoints REST usados

Base:

```text
/api/v1
```

Autenticacion:

```text
GET /api/v1/App/user
```

Clientes:

```text
GET /api/v1/GamaClient
POST /api/v1/GamaClient
PUT /api/v1/GamaClient/{id}
DELETE /api/v1/GamaClient/{id}
```

Leads:

```text
GET /api/v1/GamaLead
POST /api/v1/GamaLead
PUT /api/v1/GamaLead/{id}
DELETE /api/v1/GamaLead/{id}
```

Trabajos:

```text
GET /api/v1/GamaJob
POST /api/v1/GamaJob
PUT /api/v1/GamaJob/{id}
DELETE /api/v1/GamaJob/{id}
```

Estimados:

```text
GET /api/v1/GamaEstimate
POST /api/v1/GamaEstimate
PUT /api/v1/GamaEstimate/{id}
DELETE /api/v1/GamaEstimate/{id}
```

Citas:

```text
GET /api/v1/GamaAppointment
POST /api/v1/GamaAppointment
PUT /api/v1/GamaAppointment/{id}
DELETE /api/v1/GamaAppointment/{id}
```

Gastos:

```text
GET /api/v1/GamaExpense
POST /api/v1/GamaExpense
```

Fotos:

```text
POST /api/v1/Attachment
GET /api/v1/GamaPhoto
POST /api/v1/GamaPhoto
```

## Probar endpoints con curl

No uses `python3 -m http.server` para estas pruebas. Ese comando solo sirve HTML/CSS/JS y no ejecuta PHP, por lo que no existe `/api/v1`.

Configura variables de prueba:

```bash
export ESPO_USER="espocrm"
export ESPO_PASS="CAMBIA_ESTE_PASSWORD_LOCAL"
export AUTH=$(printf "%s:%s" "$ESPO_USER" "$ESPO_PASS" | base64)
export API="http://localhost:8080/api/v1"
```

Prueba login/API:

```bash
curl -i "$API/App/user" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false"
```

Prueba clientes:

```bash
curl -i "$API/GamaClient" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false"
```

```bash
curl -i -X POST "$API/GamaClient" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false" \
  -H "Content-Type: application/json" \
  -d '{"name":"Cliente Prueba","phone":"555-0100","emailAddress":"cliente@example.com","source":"Google","status":"Active"}'
```

Prueba trabajos:

```bash
curl -i "$API/GamaJob" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false"
```

```bash
curl -i -X POST "$API/GamaJob" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false" \
  -H "Content-Type: application/json" \
  -d '{"name":"Trabajo Prueba","service":"drywall","status":"Pending","startDate":"2026-05-27"}'
```

## Autenticacion y roles

El login usa autenticacion Basic de EspoCRM contra `App/user`.

Roles previstos en frontend:

- `Admin`: acceso total.
- `Worker`: ver trabajos asignados, actualizar trabajos, subir fotos.
- `Client`: ver estimados, progreso y fotos.

Los permisos definitivos deben configurarse en Roles/Portal Roles dentro de EspoCRM.

## Abrir en Mac

Con backend real encendido:

```bash
brew services start mysql
brew services start php
brew services start httpd
```

App Gama:

```text
http://localhost:8080/client/custom/gama-home-solutions/index.html
```

EspoCRM admin:

```text
http://localhost:8080/
```

Importante: el servidor Python solo sirve el frontend. Para que el login y la API funcionen, debes abrir la app desde una instalacion real de EspoCRM con PHP y `/api/v1` disponible.

## Ver desde iPhone

1. Conecta Mac y iPhone al mismo Wi-Fi.
2. Obtén la IP local:

```bash
ipconfig getifaddr en0
```

3. Abre en Safari:

```text
http://TU_IP_LOCAL:8080/client/custom/gama-home-solutions/index.html
```

Ejemplo:

```text
http://192.168.2.2:8080/client/custom/gama-home-solutions/index.html
```

## Estructura de carpetas

```text
client/custom/gama-home-solutions/
  index.html
  styles.css
  app.js
  services/api.js
  manifest.json
  icon.svg

public/client/custom/gama-home-solutions
  -> enlace simbolico al frontend real en client/custom/gama-home-solutions

custom/Espo/Custom/Resources/
  metadata/entityDefs/
  metadata/scopes/
  metadata/clientDefs/
  metadata/aclDefs/
  layouts/
  i18n/en_US/

custom/Espo/Custom/Controllers/
  GamaClient.php
  GamaLead.php
  GamaJob.php
  GamaEstimate.php
  GamaAppointment.php
  GamaExpense.php
  GamaPhoto.php
```

## Validaciones realizadas

- `php clear_cache.php && php rebuild.php` ejecuta sin errores.
- JSON custom validado.
- `GET /api/v1/GamaClient` autenticado responde `200 OK`.
- `GET /api/v1/GamaJob` autenticado responde `200 OK`.
- `POST /api/v1/GamaClient` guarda datos reales.
- `POST /api/v1/GamaJob` guarda datos reales.

## Notas

- El diseño responsive existente se mantiene.
- La navegacion desktop y movil se mantiene.
- No se cargan datos falsos nuevos.
- Si no hay backend EspoCRM disponible, la app muestra login/error de API.

## Estado actual del proyecto

Hecho:

- Frontend responsive custom para Gama Home Solutions.
- Backend preparado con entidades `Gama*`.
- `services/api.js` usa `/api/v1` como base REST.
- Documentacion de instalacion y validacion agregada.

Falta validar en cada ambiente:

- Instalacion limpia de EspoCRM.
- Credenciales reales del administrador.
- Creacion real de registros en MySQL mediante `POST /api/v1/GamaClient` y `POST /api/v1/GamaJob`.
- Permisos finales por roles dentro de EspoCRM.

No hacer todavia:

- No integrar Angi, pagos, SMS, Google ni Facebook.
- No agregar nuevas pantallas.
- No cambiar el diseno visual actual.

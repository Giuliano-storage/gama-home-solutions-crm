# Gama Home Solutions CRM

Repositorio recomendado: `gama-home-solutions-crm`.

Aplicacion web responsive para Gama Home Solutions LLC, construida sobre EspoCRM para administrar clientes, leads, trabajos, estimados, calendario, finanzas basicas y fotos de proyectos desde Mac, Windows, tablet, iPhone y Android.

Este proyecto no es solo una demo estatica: el objetivo actual es usar el backend real de EspoCRM, su API REST y una base de datos MySQL/MariaDB.

## Estado Actual Del Proyecto

Ya esta hecho:

- Frontend responsive en `client/custom/gama-home-solutions/`.
- Navegacion con sidebar en desktop y menu inferior en movil.
- Capa API separada en `client/custom/gama-home-solutions/services/api.js`.
- Base REST configurada como `/api/v1`.
- Entidades custom de EspoCRM creadas con prefijo `Gama`.
- Controladores REST para que EspoCRM exponga las entidades custom.
- Documentacion de instalacion en `docs/setup.md`.
- Guia rapida para abrir en Mac y iPhone en `docs/run-local.md`.

Falta validar en cada Mac nueva:

- Que PHP, Composer, MySQL y Apache/httpd esten instalados.
- Que EspoCRM termine la instalacion web sin pantalla en blanco.
- Que `php clear_cache.php` y `php rebuild.php` corran sin errores.
- Que `GET` y `POST` contra `GamaClient` y `GamaJob` guarden datos reales.

No debe hacerse todavia:

- No agregar integracion con Angi.
- No agregar pagos.
- No agregar SMS.
- No agregar Google ni Facebook.
- No agregar nuevas pantallas.
- No cambiar el diseno visual actual.

## Tecnologias Usadas

- EspoCRM como backend CRM y API REST.
- PHP para backend.
- MySQL o MariaDB para base de datos.
- Apache/httpd para servir EspoCRM.
- HTML, CSS y JavaScript vanilla para la app custom.
- API REST de EspoCRM bajo `/api/v1`.

## Estructura Del Proyecto

```text
client/custom/gama-home-solutions/
  index.html
  styles.css
  app.js
  services/api.js
  manifest.json
  icon.svg

public/client/custom/gama-home-solutions -> client/custom/gama-home-solutions

custom/Espo/Custom/Controllers/
  GamaClient.php
  GamaLead.php
  GamaJob.php
  GamaEstimate.php
  GamaAppointment.php
  GamaExpense.php
  GamaPhoto.php

custom/Espo/Custom/Resources/
  metadata/entityDefs/
  metadata/scopes/
  metadata/clientDefs/
  metadata/aclDefs/
  layouts/
  i18n/en_US/

docs/
  setup.md
  run-local.md
  gama-home-solutions.md
```

## Entidades Custom

EspoCRM debe reconocer estas entidades:

- `GamaClient`
- `GamaLead`
- `GamaJob`
- `GamaEstimate`
- `GamaAppointment`
- `GamaExpense`
- `GamaPhoto`

Relaciones principales:

- `GamaClient` tiene leads, trabajos, estimados y citas.
- `GamaJob` tiene fotos, gastos y estimados.

## Instalar En Mac

Instala Homebrew si no lo tienes:

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

Instala dependencias:

```bash
brew install php composer mysql httpd
brew services start mysql
brew services start php
brew services start httpd
```

Instala dependencias PHP del proyecto:

```bash
cd "/Users/giulianoalessandrinivillamediana/Documents/app personal"
composer install
```

## Configurar Base De Datos

Entra a MySQL:

```bash
mysql -u root
```

Crea la base de datos y usuario local:

```sql
CREATE DATABASE espocrm_gama CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'espocrm'@'localhost' IDENTIFIED BY 'CAMBIA_ESTE_PASSWORD_LOCAL';
GRANT ALL PRIVILEGES ON espocrm_gama.* TO 'espocrm'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

## Configurar Apache/EspoCRM

Apache debe servir la raiz del repositorio en:

```text
http://localhost:8080
```

El `DocumentRoot` debe apuntar a la carpeta del repo:

```text
/Users/giulianoalessandrinivillamediana/Documents/app personal
```

Tambien debe estar habilitado `AllowOverride All`, porque EspoCRM usa reglas de `.htaccess`.

Abre el instalador:

```text
http://localhost:8080/install/
```

Datos recomendados para instalacion local:

```text
Host: localhost
Database Name: espocrm_gama
Username: espocrm
Password: CAMBIA_ESTE_PASSWORD_LOCAL
```

Despues de instalar, ejecuta rebuild/cache:

```bash
cd "/Users/giulianoalessandrinivillamediana/Documents/app personal"
php clear_cache.php
php rebuild.php
```

## Probar API Real

No uses `python3 -m http.server` como backend. Ese comando solo sirve archivos estaticos del frontend; no ejecuta PHP, no levanta EspoCRM y no expone `/api/v1`.

Primero define usuario y contrasena de EspoCRM:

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

Prueba listar clientes:

```bash
curl -i "$API/GamaClient" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false"
```

Prueba crear cliente:

```bash
curl -i -X POST "$API/GamaClient" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false" \
  -H "Content-Type: application/json" \
  -d '{"name":"Cliente Prueba","phone":"555-0100","emailAddress":"cliente@example.com","source":"Google","status":"Active"}'
```

Prueba listar trabajos:

```bash
curl -i "$API/GamaJob" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false"
```

Prueba crear trabajo:

```bash
curl -i -X POST "$API/GamaJob" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false" \
  -H "Content-Type: application/json" \
  -d '{"name":"Trabajo Prueba","service":"drywall","status":"Pending","startDate":"2026-05-27"}'
```

## Abrir La App En Mac

Enciende servicios:

```bash
brew services start mysql
brew services start php
brew services start httpd
```

Abre la app:

```text
http://localhost:8080/client/custom/gama-home-solutions/index.html
```

La ruta anterior se sirve desde EspoCRM mediante un enlace simbolico en `public/client/custom/gama-home-solutions`, apuntando al frontend real en `client/custom/gama-home-solutions`.

Abre EspoCRM admin:

```text
http://localhost:8080/
```

## Abrir La App En iPhone

1. Conecta la Mac y el iPhone al mismo Wi-Fi.
2. En la Mac ejecuta:

```bash
ipconfig getifaddr en0
```

3. En Safari del iPhone abre:

```text
http://TU_IP_LOCAL:8080/client/custom/gama-home-solutions/index.html
```

Ejemplo:

```text
http://192.168.1.25:8080/client/custom/gama-home-solutions/index.html
```

## Errores Esperados Y Soluciones

`401 Unauthorized`: usuario o contrasena incorrectos, o headers de autenticacion incompletos. Vuelve a crear `AUTH` y prueba `GET /api/v1/App/user`.

`404 Not Found` en `GamaClient` o `GamaJob`: EspoCRM no reconocio la entidad o falta el controlador. Ejecuta `php clear_cache.php` y `php rebuild.php`.

Pantalla blanca en EspoCRM: faltan assets/transpilacion o cache. Ejecuta `composer install`, `npm install --ignore-scripts` si aplica, `node js/transpile.js`, `php clear_cache.php` y `php rebuild.php`.

La app abre pero login falla: confirma que estas entrando por `http://localhost:8080/client/custom/gama-home-solutions/index.html`, no por un servidor estatico.

No abre desde iPhone: confirma que Mac y iPhone estan en el mismo Wi-Fi, usa la IP de `ipconfig getifaddr en0` y revisa que Apache escuche en el puerto `8080`.

## Siguiente Paso Recomendado

Validar en una Mac limpia que los comandos de instalacion crean la base de datos, instalan EspoCRM, ejecutan rebuild/cache y permiten crear registros reales en `GamaClient` y `GamaJob` desde la app.

## Licencia

Este proyecto esta basado en EspoCRM, que usa licencia GNU AGPLv3. Mantener los avisos de licencia de EspoCRM al distribuir o publicar el codigo.

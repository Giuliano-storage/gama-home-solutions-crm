# Ejecutar Gama Home Solutions CRM En Local

Esta guia explica como correr el proyecto con backend real de EspoCRM en Mac y como abrirlo desde un iPhone en la misma red Wi-Fi.

No uses `python3 -m http.server` como backend. Ese comando solo sirve archivos estaticos y no ejecuta PHP, EspoCRM, MySQL ni `/api/v1`.

## Estado De La Estructura

Rama principal de trabajo:

```text
codex/gama-home-platform
```

Repositorio:

```text
https://github.com/Giuliano-storage/gama-home-solutions-crm.git
```

Frontend custom:

```text
client/custom/gama-home-solutions/
```

Entrada de la app:

```text
client/custom/gama-home-solutions/index.html
```

Ruta publica servida por Apache/EspoCRM:

```text
public/client/custom/gama-home-solutions -> client/custom/gama-home-solutions
```

Capa API:

```text
client/custom/gama-home-solutions/services/api.js
```

Base REST usada por la app:

```text
/api/v1
```

## Entidades Gama En EspoCRM

Estas entidades deben existir en `custom/Espo/Custom/Resources`:

- `GamaClient`
- `GamaLead`
- `GamaJob`
- `GamaEstimate`
- `GamaAppointment`
- `GamaExpense`
- `GamaPhoto`

Controladores REST esperados:

```text
custom/Espo/Custom/Controllers/
```

## Opcion 1 - Abrir En Mac

1. Entra al proyecto:

```bash
cd "/Users/giulianoalessandrinivillamediana/Documents/app personal"
```

2. Instala dependencias PHP:

```bash
composer install
```

3. Enciende servicios:

```bash
brew services start mysql
brew services start php
brew services start httpd
```

4. Si todavia no instalaste EspoCRM, abre el instalador:

```text
http://localhost:8080/install/
```

5. Abre la app de Gama:

```text
http://localhost:8080/client/custom/gama-home-solutions/index.html
```

6. Abre EspoCRM admin:

```text
http://localhost:8080/
```

## Opcion 2 - Abrir En iPhone

1. Conecta la Mac y el iPhone al mismo Wi-Fi.

2. En la Mac, obtiene la IP local:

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

## Configuracion Apache/httpd

El proyecto necesita Apache con `.htaccess` activo.

Debe existir:

```text
.htaccess
public/
```

El `DocumentRoot` de Apache debe apuntar a la raiz del repo:

```text
/Users/giulianoalessandrinivillamediana/Documents/app personal
```

Dentro del bloque `<Directory>` del proyecto, Apache debe permitir overrides:

```apache
AllowOverride All
Require all granted
```

Verifica configuracion de Apache:

```bash
apachectl configtest
```

Debe responder:

```text
Syntax OK
```

## Rebuild Y Cache De EspoCRM

Ejecuta estos comandos despues de instalar EspoCRM, crear entidades custom o cambiar metadata:

```bash
cd "/Users/giulianoalessandrinivillamediana/Documents/app personal"
php clear_cache.php
php rebuild.php
```

## Validar Que El Frontend Sirve Bien

La app debe responder HTML propio de Gama:

```bash
curl -sS "http://localhost:8080/client/custom/gama-home-solutions/index.html" | head -5
```

Debe verse algo parecido a:

```html
<!doctype html>
<html lang="es">
```

## Validar API Real

Define credenciales locales de EspoCRM:

```bash
export ESPO_USER="espocrm"
export ESPO_PASS="TU_PASSWORD_LOCAL"
export AUTH=$(printf "%s:%s" "$ESPO_USER" "$ESPO_PASS" | base64)
export API="http://localhost:8080/api/v1"
```

Valida sesion/API:

```bash
curl -i "$API/App/user" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false"
```

Valida clientes:

```bash
curl -i "$API/GamaClient" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false"
```

Valida trabajos:

```bash
curl -i "$API/GamaJob" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false"
```

## Validar Guardado Real

Crear cliente de prueba:

```bash
curl -i -X POST "$API/GamaClient" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false" \
  -H "Content-Type: application/json" \
  -d '{"name":"Cliente Prueba Local","status":"Activo","phoneNumber":"+17869180076","emailAddress":"cliente@example.com","source":"Google"}'
```

Para crear un trabajo, usa el `id` del cliente creado:

```bash
curl -i -X POST "$API/GamaJob" \
  -H "Authorization: Basic $AUTH" \
  -H "Espo-Authorization: $AUTH" \
  -H "Espo-Authorization-By-Token: false" \
  -H "Content-Type: application/json" \
  -d '{"name":"Trabajo Prueba Local","clientId":"ID_DEL_CLIENTE","service":"Drywall","status":"Pendiente","startDate":"2026-05-28","endDate":"2026-06-04","budget":2500,"paid":0}'
```

## Problemas Comunes

Si la URL de Gama muestra EspoCRM en vez de la app custom, revisa que exista:

```text
public/client/custom/gama-home-solutions
```

Si `GamaClient` o `GamaJob` dan `404`, ejecuta:

```bash
php clear_cache.php
php rebuild.php
```

Si recibes `401 Unauthorized`, revisa usuario, password y headers `Authorization` / `Espo-Authorization`.

Si el iPhone no abre la app, confirma:

- Mac y iPhone estan en el mismo Wi-Fi.
- Apache/httpd esta encendido.
- Estas usando la IP de `ipconfig getifaddr en0`.
- La URL usa puerto `8080`.


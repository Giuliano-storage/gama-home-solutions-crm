# Gama Home Solutions CRM

Nombre recomendado del repositorio: `gama-home-solutions-crm`.

Plataforma web responsive para Gama Home Solutions LLC, construida como una customizacion sobre EspoCRM. Incluye una app operativa para administrar clientes, leads, trabajos, estimados, calendario, finanzas basicas, galeria de fotos y configuracion de la empresa.

## Estado del proyecto

- Frontend responsive listo para Mac, Windows, tablet, iPhone y Android.
- Navegacion lateral en computadora y menu inferior en movil.
- Backend conectado a entidades reales de EspoCRM mediante REST API.
- Datos de negocio fuera de `localStorage`.
- Entidades `Gama*` creadas como metadata custom de EspoCRM.
- Endpoints principales validados con autenticacion real.

## Funciones principales

- Dashboard con clientes, leads, trabajos, ingresos, estimados, citas y fuente Angi.
- CRM de clientes con busqueda, filtros, perfil, notas e historial.
- Leads con estados y conversion a cliente.
- Trabajos con servicio, estado, fechas, notas y fotos.
- Estimados con mano de obra, materiales, margen, tax, deposito y total.
- Galeria antes, durante y despues.
- Calendario diario, semanal y mensual.
- Finanzas basicas con ingresos, gastos, ganancia y pagos.
- Configuracion de empresa, servicios, precios base, usuarios y tema claro/oscuro.

## Rutas importantes

```text
client/custom/gama-home-solutions/
  index.html
  styles.css
  app.js
  services/api.js
  manifest.json
  icon.svg

custom/Espo/Custom/Controllers/
custom/Espo/Custom/Resources/

docs/setup.md
docs/gama-home-solutions.md
```

## Abrir en Mac

Desde la carpeta del proyecto:

```bash
cd "/Users/giulianoalessandrinivillamediana/Documents/app personal"
brew services start mysql
brew services start php
brew services start httpd
```

App de Gama:

```text
http://localhost:8080/client/custom/gama-home-solutions/index.html
```

Panel EspoCRM:

```text
http://localhost:8080/
```

## Abrir en iPhone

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

## Validacion backend

Despues de instalar EspoCRM y crear las entidades custom:

```bash
php clear_cache.php
php rebuild.php
```

Endpoints validados:

```text
GET  /api/v1/GamaClient
POST /api/v1/GamaClient
GET  /api/v1/GamaJob
POST /api/v1/GamaJob
GET  /api/v1/GamaLead
GET  /api/v1/GamaEstimate
GET  /api/v1/GamaAppointment
GET  /api/v1/GamaExpense
GET  /api/v1/GamaPhoto
POST /api/v1/Attachment
```

## Notas para GitHub

No subir archivos locales de instalacion, cache, credenciales, uploads, `node_modules` ni configuracion privada de `data/`. Este repo debe compartir solo la customizacion, la documentacion y los archivos necesarios para instalarla sobre EspoCRM.


# Gama Home Solutions CRM

Nombre recomendado del repositorio: `gama-home-solutions-crm`.

Esta customizacion agrega una app responsive para Gama Home Solutions LLC sin modificar el core de EspoCRM.

## Ubicacion

- App: `client/custom/gama-home-solutions/index.html`
- Estilos: `client/custom/gama-home-solutions/styles.css`
- Logica de UI: `client/custom/gama-home-solutions/app.js`
- Capa API REST: `client/custom/gama-home-solutions/services/api.js`

## Que incluye

- Dashboard principal con clientes, leads, trabajos, ingresos, estimados, citas y fuente Angi.
- CRM de clientes con busqueda, filtros, perfil, contacto, notas, historial y fuente.
- Leads con estados y conversion a cliente.
- Trabajos/proyectos con estado, servicio, fechas, presupuesto, notas y fotos.
- Estimados con mano de obra, materiales, square feet, margen, tax, deposito, total e impresion/PDF.
- Galeria antes/durante/despues conectada a fotos de trabajos.
- Calendario con vista diaria, semanal y mensual.
- Finanzas basicas con ingresos, gastos, ganancia estimada y pagos.
- Configuracion de empresa, servicios, precios base, usuarios y tema claro/oscuro.
- Navegacion lateral en desktop y menu inferior en telefono.

## Abrir en Mac

Con backend real de EspoCRM encendido por Apache/Homebrew:

```bash
brew services start mysql
brew services start php
brew services start httpd
```

Abre la app operativa de Gama:

```text
http://localhost:8080/client/custom/gama-home-solutions/index.html
```

Abre EspoCRM admin:

```text
http://localhost:8080/
```

Importante: no uses `python3 -m http.server` para probar login, API o fotos. Ese servidor solo sirve archivos estaticos y no ejecuta EspoCRM.

## Abrir en iPhone

1. Conecta Mac y iPhone al mismo Wi-Fi.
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

## Datos

La app usa entidades reales de EspoCRM por REST API. No guarda datos de negocio en `localStorage`.

## Estado actual validado

- EspoCRM instalado con MySQL.
- Entidades `Gama*` reconocidas por EspoCRM.
- Endpoints REST de `GamaClient`, `GamaJob`, `GamaLead`, `GamaEstimate`, `GamaAppointment`, `GamaExpense` y `GamaPhoto` responden `200 OK` autenticados.
- `POST /api/v1/GamaClient` y `POST /api/v1/GamaJob` guardan datos reales.

## Siguiente paso para produccion

Ver `docs/setup.md` para instalacion, endpoints y entidades custom creadas.

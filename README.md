# proyectoweb — Sistema de Gestión de Inventarios y Pedidos

Proyecto integrador de la facultad: un sistema web para gestionar productos, distribuidores, bodegas, pedidos y empleados, con integraciones a APIs externas (conversión de monedas, geocodificación y rutas, traducción, códigos de barras y Google Calendar).

Este repositorio es una copia del proyecto con un historial limpio y **sin credenciales**.

## 📁 Estructura

| Carpeta | Descripción |
|:---|:---|
| [`proybackendgrupo05/`](./proybackendgrupo05) | API REST en **Node.js / Express 5**, con Sequelize y **PostgreSQL** (incluye `docker-compose.yml` para levantar PostgreSQL y pgAdmin). |
| [`proyfrontendgrupo05/`](./proyfrontendgrupo05) | SPA en **Angular** que consume la API. |

## 🔐 Configuración y credenciales

Se eliminaron todas las credenciales que estaban en el código (API keys de servicios externos, contraseñas y secretos). Para ejecutar el proyecto hay que configurarlas localmente:

- **Backend:** copiá [`proybackendgrupo05/.env.example`](./proybackendgrupo05/.env.example) como `.env` y completá tus propios valores (base de datos, `JWT_SECRET`, claves de APILayer, OpenRouteService y RapidAPI, y Google Calendar). Los servicios leen estas claves desde variables de entorno.
- **Frontend:** completá el Google Client ID y el ID del calendario en [`proyfrontendgrupo05/src/environments/environment.ts`](./proyfrontendgrupo05/src/environments/environment.ts), donde figuran como `YOUR_GOOGLE_CLIENT_ID_HERE` y `YOUR_GOOGLE_CALENDAR_ID_HERE`.

Los archivos `.env` están excluidos en `.gitignore`.

## 🛡️ Auditoría de seguridad

Este proyecto fue auditado desde el enfoque AppSec. El informe completo, con los hallazgos y las remediaciones propuestas, está en:

👉 **[auditoria-appsec-proyectoweb](https://github.com/DanielPalermoo/auditoria-appsec-proyectoweb)**

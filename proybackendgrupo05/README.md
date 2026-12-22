# Sistema de Gestión de Inventario — API REST

Backend de un sistema de gestión de inventario y pedidos para depósitos: control de stock, ubicación física en bodega, pedidos a distribuidores internacionales, auditoría de operaciones y un dashboard analítico con exportación a Excel/PDF.

Construido con **Node.js + Express 5**, **PostgreSQL** vía **Sequelize**, autenticación **JWT** con control de acceso por roles, e integración con **6 APIs externas** para enriquecer los datos del negocio.

> Cliente web (Angular 21): [proyfrontendgrupo05](https://github.com/adrielt06/proyfrontendgrupo05)

---

## Tabla de contenidos

- [Características](#características)
- [Stack tecnológico](#stack-tecnológico)
- [Arquitectura](#arquitectura)
- [Modelo de datos](#modelo-de-datos)
- [Puesta en marcha](#puesta-en-marcha)
- [Variables de entorno](#variables-de-entorno)
- [API](#api)
- [Autenticación y roles](#autenticación-y-roles)
- [Integraciones externas](#integraciones-externas)
- [Estructura del proyecto](#estructura-del-proyecto)

---

## Características

**Gestión de inventario**
- CRUD de productos, distribuidores, empleados y ubicaciones de bodega.
- Baja lógica (`estado: boolean`) en todas las entidades: nada se borra, se desactiva.
- Ubicación física granular del stock: pasillo → estantería → nivel → posición.
- Control de stock mínimo para alertas de reposición.

**Alta de productos asistida por API**
Al crear un producto solo se envía el código de barras y el distribuidor. El backend automáticamente:
1. Consulta el código en una base de datos pública de códigos de barra (UPCitemdb) y recupera nombre, descripción, marca e imagen.
2. Traduce la descripción del inglés al español (Deep Translate).
3. Convierte el precio desde la moneda del distribuidor a moneda local con cotización en tiempo real (APILayer).

**Pedidos con logística calculada**
Al registrar un pedido, el sistema geocodifica la dirección del distribuidor, calcula la ruta en camión hasta las coordenadas del depósito (OpenRouteService), deriva la **fecha estimada de llegada** a partir de la duración del viaje y crea el evento correspondiente en **Google Calendar**. Todo el alta corre dentro de una transacción de Sequelize: si algo falla, no queda un pedido a medias.

**Trazabilidad**
- Tabla de auditoría que registra cada `CREATE` / `UPDATE` / `DELETE` con el empleado responsable, la entidad afectada y una descripción legible.
- Registro de sesiones con fecha de login y logout por empleado.

**Dashboard y reportes**
- Endpoints agregados: resumen general, productos por distribuidor, estado de stock, entradas mensuales.
- Listado de productos paginado con búsqueda y filtros combinables (estado, distribuidor, rango de precio, nivel de stock).
- Exportación del inventario a **Excel** multi-hoja (ExcelJS) y a **PDF** (PDFKit), respetando los filtros aplicados.

---

## Stack tecnológico

| Área | Tecnología |
|---|---|
| Runtime | Node.js (CommonJS) |
| Framework | Express 5 |
| Base de datos | PostgreSQL 16 |
| ORM | Sequelize 6 |
| Autenticación | jsonwebtoken (JWT) + bcrypt |
| Reportes | ExcelJS · PDFKit |
| Integraciones | googleapis (Calendar API) |
| Infraestructura | Docker Compose (PostgreSQL + pgAdmin) |
| Desarrollo | nodemon · dotenv |

---

## Arquitectura

Separación de responsabilidades en capas:

```
Request
  │
  ├─▶ routes/        Definición de endpoints y middlewares de autorización
  │
  ├─▶ controllers/   Validación de entrada, orquestación y forma de la respuesta HTTP
  │
  ├─▶ services/      Lógica de negocio e integraciones con APIs de terceros
  │
  └─▶ models/        Entidades Sequelize y asociaciones
        │
        └─▶ PostgreSQL
```

Decisiones de diseño destacadas:

- **Middlewares componibles de autorización** — `verifyToken` valida el JWT e inyecta `empleadoId` y `rol` en el request; `verifyRole('ADMIN', 'SUPERVISOR')` es una factory que devuelve el middleware para los roles indicados. Se encadenan por ruta, lo que hace explícito el permiso de cada endpoint con una sola lectura.
- **Hashing en el modelo, no en el controlador** — los hooks `beforeCreate` / `beforeUpdate` de `Empleado` aplican bcrypt. Ninguna ruta puede guardar una contraseña en texto plano por olvido.
- **Degradación controlada de las APIs externas** — cada servicio de terceros captura sus propios errores y devuelve un fallback (el texto sin traducir, el monto sin convertir, un pedido sin evento de calendario). Una caída de un proveedor externo no tumba una operación de negocio.
- **Asociaciones centralizadas** — `models/associations.js` concentra todas las relaciones y reexporta los modelos ya vinculados, evitando dependencias circulares entre archivos de modelo.

---

## Modelo de datos

```
Distribuidor ──1:N──▶ Producto ──1:N──▶ Bodega        (ubicaciones físicas)
      │                   │
      │                   └──1:N──▶ DetallePedido
      │                                  ▲
      └──────1:N──────▶ Pedido ──1:N─────┘            (CASCADE en el detalle)
                          ▲
Empleado ──1:N────────────┘
   ├──1:N──▶ Sesion        (historial de login/logout)
   └──1:N──▶ Auditoria     (bitácora de operaciones)
```

Las tablas se crean automáticamente con `sequelize.sync()` al levantar el servidor.

---

## Puesta en marcha

### Requisitos

- Node.js 18 o superior (se usa `fetch` nativo)
- Docker y Docker Compose — o una instancia propia de PostgreSQL

### Instalación

```bash
git clone https://github.com/adrielt06/proybackendgrupo05.git
cd proybackendgrupo05
npm install
```

### Base de datos

```bash
docker compose up -d
```

Levanta dos contenedores:

| Servicio | Puerto | Acceso |
|---|---|---|
| PostgreSQL | `5432` | usuario `postgres` · base `db_final` |
| pgAdmin | `8080` | `admin@admin.com` |

> Las credenciales del `docker-compose.yml` son para desarrollo local. Cámbialas antes de exponer estos servicios fuera de tu máquina.

### Configuración

Crea un archivo `.env` en la raíz (ver [variables de entorno](#variables-de-entorno)).

### Ejecución

```bash
npm run dev     # con recarga automática (nodemon)
node index.js   # ejecución directa
```

La API queda disponible en `http://localhost:3000`. Al iniciar, sincroniza el esquema y lo informa por consola.

> CORS está configurado para aceptar únicamente `http://localhost:4200` (el frontend Angular). Ajusta el origen en `index.js` si vas a desplegarlo.

---

## Variables de entorno

```env
# Servidor
PORT=3000

# Base de datos
DB_HOST=localhost
DB_PORT=5432
DB_NAME=db_final
DB_USER=postgres
DB_PASSWORD=tu_password

# Autenticación
JWT_SECRET=tu_secreto_jwt

# Google Calendar
GOOGLE_CALENDAR_ID=tu_calendar_id@group.calendar.google.com
```

La integración con Google Calendar además requiere un archivo JSON de credenciales de **cuenta de servicio** en la raíz del proyecto (referenciado desde `src/services/calendar.service.js`). El archivo está excluido del control de versiones y el calendario destino debe compartirse con el email de esa cuenta de servicio.

---

## API

Base URL: `http://localhost:3000/api`

### Autenticación

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/empleados/login-jwt` | Público | Login con email y contraseña; devuelve el JWT |
| `POST` | `/empleados/login-google-jwt` | Público | Login federado con Google |
| `POST` | `/empleados/logout` | Autenticado | Cierra la sesión activa y registra la fecha |

### Empleados

| Método | Endpoint | Acceso |
|---|---|---|
| `GET` | `/empleados` | `ADMIN` |
| `GET` | `/empleados/todos` | Autenticado |
| `GET` | `/empleados/:id` | `ADMIN` |
| `POST` | `/empleados` | `ADMIN` |
| `PUT` | `/empleados/:id` | `ADMIN` |
| `PUT` | `/empleados/delete/:id` | `ADMIN` |
| `GET` | `/empleados/historial-login` | Autenticado |
| `GET` | `/empleados/auditorias` | Autenticado |

### Productos

| Método | Endpoint | Acceso |
|---|---|---|
| `GET` | `/productos` · `/productos/:id` | Público |
| `POST` | `/productos` | `ADMIN` · `SUPERVISOR` · `EMPLEADO` |
| `PUT` | `/productos/:id` | `ADMIN` · `SUPERVISOR` |
| `DELETE` | `/productos/:id` | `ADMIN` · `SUPERVISOR` |

### Distribuidores y Bodegas

| Método | Endpoint | Acceso |
|---|---|---|
| `GET` | `/distribuidores` · `/bodegas` | Público |
| `POST` · `PUT` | `/distribuidores` · `/bodegas` | `ADMIN` · `SUPERVISOR` |
| `DELETE` | `/distribuidores/:id` · `/bodegas/:id` | `ADMIN` |

### Pedidos

| Método | Endpoint | Acceso |
|---|---|---|
| `GET` | `/pedidos` · `/pedidos/:id` | Público |
| `POST` | `/pedidos` | `ADMIN` · `SUPERVISOR` · `EMPLEADO` |
| `GET` | `/detalles-pedidos/pedido/:pedidoId` | Autenticado |
| `PUT` | `/detalles-pedidos/pedido/:pedidoId/producto/:productoId` | `ADMIN` · `SUPERVISOR` · `EMPLEADO` |
| `DELETE` | `/detalles-pedidos/pedido/:pedidoId/producto/:productoId` | `ADMIN` |

### Dashboard y reportes

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/dashboard` | Payload completo del dashboard |
| `GET` | `/dashboard/resumen` | Totales y activos/inactivos por entidad |
| `GET` | `/dashboard/productos-distribuidor` | Distribución de productos por proveedor |
| `GET` | `/dashboard/estado-stock` | Clasificación por nivel de stock |
| `GET` | `/dashboard/entradas-mensuales` | Serie temporal de altas por mes |
| `GET` | `/dashboard/productos` | Listado paginado con búsqueda y filtros |
| `GET` | `/dashboard/export/excel` | Descarga del inventario en `.xlsx` |
| `POST` | `/dashboard/export/pdf` | Descarga del inventario en `.pdf` |

### Utilidades

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/paises` | Catálogo de países con sus monedas |

---

## Autenticación y roles

El login devuelve un JWT firmado con `{ id, rol, email }`. Las rutas protegidas lo esperan en la cabecera:

```http
Authorization: Bearer <token>
```

Tres roles con permisos acumulativos:

| Rol | Alcance |
|---|---|
| `ADMIN` | Acceso total, incluidas las bajas y la gestión de empleados |
| `SUPERVISOR` | Gestión de inventario, distribuidores, bodegas y pedidos |
| `EMPLEADO` | Alta de productos y pedidos, consulta de inventario |

Las contraseñas se almacenan con bcrypt (10 rondas), aplicado en hooks del modelo.

---

## Integraciones externas

| Servicio | Uso |
|---|---|
| **UPCitemdb** | Búsqueda de datos de producto por código de barras |
| **Deep Translate** (RapidAPI) | Traducción EN → ES de descripciones |
| **APILayer Currency Data** | Conversión de precios a moneda local |
| **OpenRouteService** | Geocodificación y cálculo de rutas para estimar entregas |
| **Google Calendar API** | Agendado automático de las entregas de pedidos |
| **countries.dev** | Catálogo de países y monedas |

---

## Estructura del proyecto

```
proybackendgrupo05/
├── config/
│   └── database.js              Conexión Sequelize a PostgreSQL
├── src/
│   ├── controllers/             Manejadores HTTP por entidad
│   ├── models/                  Entidades Sequelize
│   │   └── associations.js      Relaciones entre modelos
│   ├── routes/                  Definición de endpoints y autorización
│   └── services/
│       ├── auditoria.service.js Bitácora de operaciones
│       ├── barcode.service.js   Lookup por código de barras
│       ├── calendar.service.js  Google Calendar
│       ├── currency.service.js  Conversión de monedas
│       ├── dashboard.service.js Agregaciones y filtros
│       ├── distance.service.js  Geocodificación y rutas
│       ├── export.service.js    Generación de Excel y PDF
│       └── translate.service.js Traducción de textos
├── docker-compose.yml           PostgreSQL + pgAdmin
└── index.js                     Punto de entrada
```

---

## Sobre el proyecto

Trabajo práctico final de Programación Web — Grupo 05. Desarrollado como aplicación full-stack junto al [cliente Angular](https://github.com/adrielt06/proyfrontendgrupo05).

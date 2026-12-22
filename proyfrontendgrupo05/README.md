# Sistema de Gestión de Inventario — Cliente Web

Aplicación web para la gestión de inventario y pedidos de un depósito: control de stock, ubicación física en bodega, pedidos a distribuidores, dashboard analítico con gráficos y auditoría de operaciones.

Desarrollada con **Angular 21** usando componentes standalone, guards funcionales con control de acceso por rol, interceptor HTTP para JWT y una UI construida sobre Bootstrap 5.

> API REST (Node.js + Express + PostgreSQL): [proybackendgrupo05](https://github.com/adrielt06/proybackendgrupo05)

---

## Tabla de contenidos

- [Características](#características)
- [Stack tecnológico](#stack-tecnológico)
- [Arquitectura](#arquitectura)
- [Módulos de la aplicación](#módulos-de-la-aplicación)
- [Control de acceso](#control-de-acceso)
- [Puesta en marcha](#puesta-en-marcha)
- [Configuración](#configuración)
- [Scripts disponibles](#scripts-disponibles)
- [Estructura del proyecto](#estructura-del-proyecto)

---

## Características

**Dashboard analítico**
Visualización del estado del inventario con gráficos de Chart.js: distribución de productos por distribuidor, clasificación por nivel de stock y evolución mensual de entradas. Incluye tarjetas de resumen y una tabla de productos con búsqueda, filtros combinables y paginación del lado del servidor. Los datos se exportan a Excel o PDF respetando los filtros activos.

**Gestión de inventario**
ABM de productos, distribuidores y ubicaciones de bodega. El alta de productos solo requiere el código de barras: el backend completa nombre, descripción traducida y precio convertido a moneda local a partir de APIs externas.

**Pedidos**
Formulario de pedido con selector de productos y detalle editable, historial de pedidos y vista de detalle por pedido. Los pedidos confirmados quedan agendados con su fecha estimada de llegada, consultable desde la vista de agenda.

**Administración y trazabilidad**
Gestión de empleados (alta, edición, búsqueda, baja lógica), historial de inicios de sesión y bitácora de auditoría con el detalle de cada operación y su responsable.

**Autenticación**
Login con email y contraseña o mediante cuenta de Google. La sesión persiste en `sessionStorage` y el token se adjunta automáticamente a cada petición saliente.

---

## Stack tecnológico

| Área | Tecnología |
|---|---|
| Framework | Angular 21 (componentes standalone) |
| Lenguaje | TypeScript 5.9 |
| Estado asíncrono | RxJS 7 |
| UI | Bootstrap 5 · Bootswatch · Bootstrap Icons |
| Tablas | ngx-datatable |
| Gráficos | Chart.js 4 |
| Testing | Vitest |
| Formato | Prettier · EditorConfig |

---

## Arquitectura

Aplicación **100 % standalone**: sin `NgModule`, con la configuración centralizada en `app.config.ts` y providers funcionales.

```
app.config.ts          provideRouter + provideHttpClient(withInterceptors)
      │
      ├─▶ app.routes.ts        Rutas con canActivate y roles declarados en data
      │        │
      │        └─▶ authGuard   Verifica sesión y rol; redirige si no corresponde
      │
      ├─▶ tokenInterceptor     Inyecta el Bearer token en cada request
      │
      ├─▶ services/            Acceso HTTP a la API, uno por dominio
      │
      ├─▶ models/              Interfaces TypeScript del dominio
      │
      └─▶ components/          Vistas organizadas por funcionalidad
```

Decisiones de diseño destacadas:

- **Autorización declarativa** — cada ruta lleva sus roles permitidos en `data: { roles: [...] }` y un único `authGuard` funcional los evalúa. Agregar una vista protegida no requiere escribir lógica nueva de permisos, y el mapa completo de accesos se lee de un vistazo en `app.routes.ts`.
- **Interceptor funcional para el token** — ningún servicio arma cabeceras de autorización a mano; el JWT se adjunta de forma transversal en `tokenInterceptor`.
- **Roles como constante tipada** — `ROLES` se define con `as const`, de modo que los roles usados en rutas y plantillas quedan verificados por el compilador en lugar de ser strings sueltos.
- **Servicios por dominio** — un servicio inyectable por entidad (`producto`, `pedido`, `bodega`, `distribuidor`, `empleado`, `auditoria`, `sesion`, `dashboard`), lo que mantiene los componentes enfocados en presentación.

---

## Módulos de la aplicación

| Ruta | Vista | Descripción |
|---|---|---|
| `/` | Home | Página de inicio |
| `/login-jwt` | Login | Acceso con credenciales o cuenta de Google |
| `/dashboard` | Dashboard | Métricas, gráficos y exportación de reportes |
| `/productos` | Productos | ABM de productos con alta asistida por código de barras |
| `/distribuidores` | Distribuidores | ABM de proveedores con país y moneda |
| `/nueva-bodega` · `/buscar-bodega` | Bodegas | Ubicaciones físicas del stock |
| `/nuevo-pedido` | Pedido | Alta de pedido con selector de productos |
| `/historial-pedidos` | Pedidos | Listado histórico |
| `/pedido-detalle/:id` | Detalle | Ítems del pedido, edición de cantidades |
| `/agenda` | Agenda | Entregas programadas |
| `/mostrar-empleados` · `/registrar-empleado` · `/buscar-empleado` · `/editar-empleado/:id` | Empleados | Gestión de usuarios del sistema |
| `/historial-login` | Sesiones | Registro de inicios de sesión |
| `/auditorias` | Auditoría | Bitácora de operaciones del sistema |

---

## Control de acceso

Tres roles determinan qué vistas son alcanzables. El `authGuard` redirige al login si no hay sesión, o al inicio si el rol no está autorizado.

| Vista | `ADMIN` | `SUPERVISOR` | `EMPLEADO` |
|---|:--:|:--:|:--:|
| Dashboard | ✓ | ✓ | — |
| Productos | ✓ | ✓ | ✓ |
| Pedidos y agenda | ✓ | ✓ | ✓ |
| Distribuidores y bodegas | ✓ | ✓ | — |
| Historial de login y auditorías | ✓ | ✓ | — |
| Gestión de empleados | ✓ | — | — |

El control es doble: el guard evita la navegación en el cliente y la API valida el rol del JWT en cada endpoint protegido.

---

## Puesta en marcha

### Requisitos

- Node.js 20 o superior
- La [API del proyecto](https://github.com/adrielt06/proybackendgrupo05) corriendo en `http://localhost:3000`

### Instalación

```bash
git clone https://github.com/adrielt06/proyfrontendgrupo05.git
cd proyfrontendgrupo05
npm install
```

### Ejecución

```bash
npm start
```

La aplicación queda disponible en `http://localhost:4200` con recarga automática.

> El backend acepta peticiones CORS únicamente desde `http://localhost:4200`, por lo que conviene mantener ese puerto en desarrollo.

---

## Configuración

`src/environments/environment.ts` concentra los parámetros del entorno:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  googleClientId: '<tu-client-id>.apps.googleusercontent.com'
};
```

Para el login con Google es necesario un **OAuth Client ID** de tipo aplicación web en Google Cloud Console, con `http://localhost:4200` declarado como origen autorizado.

---

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm start` | Servidor de desarrollo en `localhost:4200` |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run watch` | Compilación incremental en modo desarrollo |
| `npm test` | Ejecución de tests unitarios con Vitest |

---

## Estructura del proyecto

```
src/
├── app/
│   ├── components/
│   │   ├── dashboard/           Métricas, gráficos y exportación
│   │   ├── productos/           ABM de productos
│   │   ├── distribuidores/      ABM de proveedores
│   │   ├── bodega/              Ubicaciones físicas
│   │   ├── pedido/              Alta y listado de pedidos
│   │   ├── pedido-detalle/      Detalle e ítems del pedido
│   │   ├── empleados/           Gestión de usuarios
│   │   ├── agenda/              Entregas programadas
│   │   ├── auditorias/          Bitácora de operaciones
│   │   ├── historial-login/     Registro de sesiones
│   │   ├── login-form/          Autenticación
│   │   └── layout/              Header y footer
│   ├── constants/roles.ts       Roles del sistema
│   ├── guards/auth.guard.ts     Protección de rutas por sesión y rol
│   ├── models/                  Interfaces del dominio
│   ├── services/                Comunicación con la API
│   │   └── token-interceptor.ts Inyección del JWT
│   ├── app.config.ts            Providers de la aplicación
│   └── app.routes.ts            Mapa de rutas y permisos
├── environments/                Configuración por entorno
└── styles.css                   Estilos globales
```

---

## Sobre el proyecto

Trabajo práctico final de Programación Web — Grupo 05. Desarrollado como aplicación full-stack junto a la [API REST](https://github.com/adrielt06/proybackendgrupo05).

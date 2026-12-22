import { Routes } from '@angular/router';
import { Dashboard } from './components/dashboard/dashboard';
import { Home } from './components/home/home';

import { Buscar } from './components/empleados/buscar/buscar';
import { Registrar } from './components/empleados/registrar/registrar';
import { Listar } from './components/empleados/listar/listar';
import { Editar } from './components/empleados/editar/editar';

import { ProductosComponent } from './components/productos/productos';
import { DistribuidoresComponent } from './components/distribuidores/distribuidores';
import { PedidoForm } from './components/pedido/pedido-form/pedido-form';
import { PedidoList } from './components/pedido/pedido-list/pedido-list';
import { PedidoDetalle } from './components/pedido-detalle/pedido-detalle';
import { BodegaForm } from './components/bodega/bodega-form/bodega-form';
import { BodegaBuscar } from './components/bodega/bodega-buscar/bodega-buscar';

import { LoginForm } from './components/login-form/login-form';
import { authGuard } from './guards/auth.guard';
import { HistorialLoginComponent } from './components/historial-login/historial-login';
import { Agenda } from './components/agenda/agenda';
import { Auditorias } from './components/auditorias/auditorias';

import { ROLES } from './constants/roles';

export const routes: Routes = [
  { path: 'login', component: LoginForm },
  { path: '', component: Home },

  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN, ROLES.SUPERVISOR] }
  },

  {
    path: 'mostrar-empleados',
    component: Listar,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN] }
  },

  {
    path: 'buscar-empleado',
    component: Buscar,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN] }
  },

  {
    path: 'registrar-empleado',
    component: Registrar,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN] }
  },

  {
    path: 'editar-empleado/:id',
    component: Editar,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN] }
  },

  {
    path: 'productos',
    component: ProductosComponent,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.EMPLEADO] }
  },

  {
    path: 'distribuidores',
    component: DistribuidoresComponent,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN, ROLES.SUPERVISOR] }
  },

  {
    path: 'nuevo-pedido',
    component: PedidoForm,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.EMPLEADO] }
  },

  {
    path: 'historial-pedidos',
    component: PedidoList,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.EMPLEADO] }
  },

  {
    path: 'pedido-detalle/:id',
    component: PedidoDetalle,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.EMPLEADO] }
  },

  {
    path: 'nueva-bodega',
    component: BodegaForm,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN, ROLES.SUPERVISOR] }
  },

  {
    path: 'buscar-bodega',
    component: BodegaBuscar,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN, ROLES.SUPERVISOR] }
  },

  { path: 'login-jwt', component: LoginForm },

  {
    path: 'historial-login',
    component: HistorialLoginComponent,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN, ROLES.SUPERVISOR] }
  },

  {
    path: 'auditorias',
    component: Auditorias,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN, ROLES.SUPERVISOR] }
  },

  {
    path: 'agenda',
    component: Agenda,
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.EMPLEADO] }
  },

  { path: '**', redirectTo: '' }
];
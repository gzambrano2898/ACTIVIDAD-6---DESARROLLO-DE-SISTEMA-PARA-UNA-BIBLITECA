import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { Registro } from './pages/registro/registro';
import { Dashboard } from './pages/dashboard/dashboard';
import { DashboardInicio } from './pages/dashboard-inicio/dashboard-inicio';
import { Libros } from './pages/libros/libros';
import { Usuarios } from './pages/usuarios/usuarios';
import { Prestamos } from './pages/prestamos/prestamos';

// Tabla de navegacion del frontend: define pantallas publicas y secciones del dashboard.
export const routes: Routes = [
  {
    // Al entrar a la raiz, envia al login.
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: Login
  },
  {
    path: 'registro',
    component: Registro
  },
  {
    // Layout principal autenticado de forma basica desde el componente Dashboard.
    path: 'dashboard',
    component: Dashboard,
    children: [
      {
        // Vista inicial dentro del dashboard.
        path: '',
        redirectTo: 'inicio',
        pathMatch: 'full'
      },
      {
        path: 'inicio',
        component: DashboardInicio
      },
      {
        path: 'libros',
        component: Libros
      },
      {
        path: 'usuarios',
        component: Usuarios
      },
      {
        path: 'prestamos',
        component: Prestamos
      }

      /*
      Cuando estén creados los componentes:

      ,
      ,
      {
        path: 'perfil',
        component: Perfil
      }
      */
    ]
  },
  {
    // Cualquier ruta no reconocida vuelve al login.
    path: '**',
    redirectTo: 'login'
  }
];

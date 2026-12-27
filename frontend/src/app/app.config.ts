import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';

// Configuracion principal de la aplicacion standalone de Angular.
export const appConfig: ApplicationConfig = {
  providers: [
    // Registra manejadores globales de errores del navegador.
    provideBrowserGlobalErrorListeners(),
    // Habilita el sistema de rutas declarado en app.routes.ts.
    provideRouter(routes),
    // Permite inyectar HttpClient en servicios que consumen el backend.
    provideHttpClient()
  ]
};

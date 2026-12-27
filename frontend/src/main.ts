import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Punto de entrada del frontend: monta el componente raiz con la configuracion global.
bootstrapApplication(App, appConfig)
  // Si Angular no puede iniciar, muestra el error en consola para diagnostico.
  .catch((err) => console.error(err));

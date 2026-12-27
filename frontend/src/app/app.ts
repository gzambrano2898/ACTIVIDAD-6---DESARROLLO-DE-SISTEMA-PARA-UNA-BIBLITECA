import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { ThemeService } from './services/theme';

// Componente raiz: contiene el router-outlet y carga servicios globales como el tema.
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  // Datos descriptivos del sistema; pueden usarse en futuras vistas o encabezados.
  nombre_sistema = 'Sistema de gestion Bibliotecaria';
  descripcion = 'Actividad 6 de la materia de Desarrollo de aplicacion Web - Angular 21'

  constructor(
    // Inyectar ThemeService hace que se aplique la preferencia de tema al iniciar.
    private readonly themeService: ThemeService
  ) {}
}

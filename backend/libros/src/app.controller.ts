import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

// Controlador base usado como endpoint simple de comprobacion.
@Controller()
export class AppController {
  // Inyecta el servicio base de la aplicacion.
  constructor(private readonly appService: AppService) {}

  // Responde a GET / con un mensaje de prueba.
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}

import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

// Controlador base generado por Nest para una ruta simple de comprobacion.
@Controller()
export class AppController {
  // Inyecta el servicio base para delegar la respuesta.
  constructor(private readonly appService: AppService) {}

  // Atiende GET / y confirma que el microservicio responde.
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}

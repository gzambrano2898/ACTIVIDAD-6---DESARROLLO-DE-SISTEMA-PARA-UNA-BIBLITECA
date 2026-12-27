import { Injectable } from '@nestjs/common';

// Servicio base usado por el controlador raiz.
@Injectable()
export class AppService {
  // Devuelve un mensaje simple para confirmar que el servicio responde.
  getHello(): string {
    return 'Hello World!';
  }
}

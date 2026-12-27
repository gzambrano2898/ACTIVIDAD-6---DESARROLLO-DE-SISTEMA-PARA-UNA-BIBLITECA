import { Injectable } from '@nestjs/common';

// Servicio base usado por el controlador raiz.
@Injectable()
export class AppService {
  // Devuelve un mensaje simple de comprobacion.
  getHello(): string {
    return 'Hello World!';
  }
}

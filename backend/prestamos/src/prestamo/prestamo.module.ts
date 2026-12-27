import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Prestamo } from './Entities/prestamo.entity';
import { PrestamoController } from './prestamo.controller';
import { PrestamoService } from './prestamo.service';

// Modulo funcional que agrupa la gestion de prestamos.
@Module({
  imports: [
    // Habilita el repositorio Prestamo para inyectarlo en el servicio.
    TypeOrmModule.forFeature([Prestamo]),
    // Permite realizar llamadas HTTP a los microservicios de usuarios y libros.
    HttpModule
  ],
  // Controlador con las rutas REST de prestamos.
  controllers: [PrestamoController],
  // Servicio con validaciones y operaciones de persistencia.
  providers: [PrestamoService],
})
export class PrestamoModule {}

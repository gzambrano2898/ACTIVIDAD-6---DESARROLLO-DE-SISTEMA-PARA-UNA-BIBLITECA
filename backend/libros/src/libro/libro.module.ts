import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LibroController } from './libro.controller';
import { LibroService } from './libro.service';
import { Libro } from './Entities/libro.entity';

// Modulo funcional que agrupa la administracion del catalogo de libros.
@Module({
  imports: [
    // Habilita el repositorio Libro para inyectarlo en el servicio.
    TypeOrmModule.forFeature([Libro]),
  ],
  // Controlador con las rutas REST de libros.
  controllers: [LibroController],
  // Servicio con la logica de negocio del catalogo.
  providers: [LibroService]
})
export class LibroModule {}

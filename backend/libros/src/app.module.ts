import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LibroModule } from './libro/libro.module';
import { Libro } from './libro/Entities/libro.entity';

// Modulo principal del microservicio de libros.
@Module({
  imports: [
    // Configura TypeORM para conectarse a PostgreSQL usando la entidad Libro.
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'walther20',
      database: 'MICROSERVICIO-BIBLIOTECA-LIBROS',
      entities: [Libro],
      synchronize: false,
    }),

    // Registra el modulo funcional con rutas y logica del catalogo.
    LibroModule,
  ],
})
export class AppModule {}

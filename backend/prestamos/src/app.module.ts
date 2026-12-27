import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Prestamo } from './prestamo/Entities/prestamo.entity';
import { PrestamoModule } from './prestamo/prestamo.module';

// Modulo principal del microservicio de prestamos.
@Module({
  imports: [
    // Configura TypeORM para guardar prestamos en PostgreSQL.
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'walther20',
      database: 'MICROSERVICIO-BIBLIOTECA-PRESTAMOS',
      entities: [Prestamo],
      synchronize: false,
    }),

    // Registra el modulo funcional de prestamos.
    PrestamoModule,
  ],
})
export class AppModule {}

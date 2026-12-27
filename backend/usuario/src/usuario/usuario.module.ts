import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Usuario } from './Entities/usuario.entity';
import { UsuarioController } from './usuario.controller';
import { UsuarioService } from './usuario.service';

// Agrupa la entidad, controlador y servicio propios del modulo de usuarios.
@Module({
  imports: [
    // Habilita la inyeccion del repositorio Usuario en el servicio.
    TypeOrmModule.forFeature([Usuario]),
  ],
  controllers: [
    // Expone las rutas HTTP de usuarios.
    UsuarioController,
  ],
  providers: [
    // Contiene la logica de registro, login y consultas.
    UsuarioService,
  ],
})
export class UsuarioModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Usuario } from './usuario/Entities/usuario.entity';
import { UsuarioModule } from './usuario/usuario.module';
//se importa el TypeOrmModule por medio de forRoot para establecer la conexion a la Base de datos de postgreSQL
// Modulo principal del microservicio de usuarios.
@Module({
  imports: [
    // Configura la conexion a PostgreSQL y registra la entidad Usuario.
    TypeOrmModule.forRoot({
      //el tipo de BD
      type: 'postgres',
      //se establece el entorno, que es localhost
      host: 'localhost',
      //se establece el puerto que usa la BD
      port: 5432,
      //se establece el usuario que usa la BD
      username: 'postgres',
      //se establece la contraseña de la BD
      password: 'walther20',
      //se ubica el nombre de la base de datos a utilizar
      database: 'MICROSERVICIO-USUARIO',
      //se estable que vamos a usar el archivo de usuario.entity.ts
      entities: [Usuario],
      //se establece con valor de false para que no se creen base de datos no deseadas
      synchronize: false,
    }),

    // Registra el modulo que contiene rutas y logica de usuarios.
    UsuarioModule,
  ],
})
export class AppModule {}

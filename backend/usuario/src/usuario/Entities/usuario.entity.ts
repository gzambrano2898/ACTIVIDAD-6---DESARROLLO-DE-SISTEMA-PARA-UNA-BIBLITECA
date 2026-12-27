import {Entity,Column,CreateDateColumn, PrimaryColumn,} from 'typeorm';

// Entidad que representa la tabla de usuarios en PostgreSQL.
@Entity('usuarios')
export class Usuario {

  // La cedula se usa como clave primaria.
  @PrimaryColumn()
  id_usuario_cedula!: number;

  // Datos personales del usuario.
  @Column()
  nombre!: string;

  @Column()
  apellido!: string;

  // El correo debe ser unico para evitar cuentas duplicadas.
  @Column({unique: true})
  correo!: string;

  @Column()
  telefono!: string;

  // Fecha generada automaticamente al crear el usuario.
  @CreateDateColumn({
    name: 'fecha_registro', 
  })
  fechaRegistro!: Date;

  // El hash de la contrasena no se selecciona en consultas normales.
  @Column({type: 'varchar', length: 255, select: false})
  password!: string
}

import {Column, Entity,PrimaryGeneratedColumn
} from 'typeorm';

// Entidad que representa la tabla prestamos en PostgreSQL.
@Entity('prestamos')
export class Prestamo {
  // El ID se genera automáticamente.
  @PrimaryGeneratedColumn({
    name: 'id_prestamo',
    type: 'integer',
  })
  id_prestamo!: number;

  // ID del usuario que solicita el préstamo.
  // Referencia logica al usuario registrado en el microservicio de usuarios.
  @Column({
    name: 'usuario_id',
    type: 'integer',
  })
  usuario_id!: number;

  // ID del libro prestado.
  // Referencia logica al libro registrado en el microservicio de libros.
  @Column({
    name: 'libro_id',
    type: 'integer',
  })
  libro_id!: number;

  // Fecha en la que se realiza el préstamo.
  @Column({
    name: 'fecha_prestamo',
    type: 'date',
  })
  fecha_prestamo!: string;

  // Fecha prevista para devolver el libro.
  @Column({
    name: 'fecha_devolucion',
    type: 'date',
  })
  fecha_devolucion!: string;

  // Estado actual del préstamo.
  @Column({
    name: 'estado',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  estado!: string | null;
}

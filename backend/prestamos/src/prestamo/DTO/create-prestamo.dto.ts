import {IsDateString, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min} from 'class-validator';

// DTO usado para validar los datos necesarios al registrar un prestamo.
export class CreatePrestamoDto {
  // Usuario que solicita el préstamo.
  @IsInt()
  @Min(1)
  usuario_id!: number;

  // Libro que se va a prestar.
  @IsInt()
  @Min(1)
  libro_id!: number;

  // Fecha del préstamo en formato YYYY-MM-DD.
  @IsDateString()
  @IsNotEmpty()
  fecha_prestamo!: string;

  // Fecha de devolución en formato YYYY-MM-DD.
  @IsDateString()
  @IsNotEmpty()
  fecha_devolucion!: string;

  // Estado del préstamo.
  // Si no se envia estado, el servicio asigna PRESTADO por defecto.
  @IsOptional()
  @IsString()
  @MaxLength(30)
  @IsIn(['PENDIENTE', 'PRESTADO', 'DEVUELTO', 'ATRASADO'])
  estado?: string;
}

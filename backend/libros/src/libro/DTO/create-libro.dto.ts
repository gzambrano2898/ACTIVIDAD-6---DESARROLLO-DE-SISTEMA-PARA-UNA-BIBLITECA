import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min
} from 'class-validator';

// DTO usado para validar los datos enviados al crear o actualizar libros.
export class CreateLibroDto {
  // Codigo ISBN del libro.
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  ISBN!: string;

  // Titulo principal del libro.
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  titulo!: string;

  // Autor del libro.
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  autor!: string;

  // Editorial opcional; puede guardarse como nula.
  @IsString()
  @IsOptional()
  @MaxLength(150)
  editorial?: string | null;

  // Categoria usada para clasificar el libro.
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  categoria!: string;

  // Anio de publicacion opcional.
  @IsInt()
  @IsOptional()
  @Min(0)
  anio?: number | null;

  // Cantidad total de ejemplares registrados.
  @IsInt()
  @Min(1)
  cantidad!: number;

  // Cantidad de ejemplares disponibles para prestamo.
  @IsInt()
  @Min(0)
  disponible!: number;
}

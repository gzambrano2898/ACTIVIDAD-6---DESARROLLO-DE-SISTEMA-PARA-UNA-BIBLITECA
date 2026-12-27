// Contrato usado por el frontend para representar los libros que se reciben desde el microservicio.
export interface Libro {
  id_libro: number;
  ISBN: string;
  titulo: string;
  autor: string;
  editorial: string | null;
  categoria: string;
  anio: number | null;
  cantidad: number | null;
  disponible: number | null;
}

import {
  BadRequestException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateLibroDto } from './DTO/create-libro.dto';
import { Libro } from './Entities/libro.entity';

// Servicio que contiene la logica de negocio del catalogo de libros.
@Injectable()
export class LibroService {
  // Repositorio de TypeORM para consultar y modificar la tabla libros.
  constructor(
    @InjectRepository(Libro)
    private readonly libroRepository: Repository<Libro>,
  ) {}

  // Crea un libro despues de validar que la disponibilidad sea coherente.
  async crear(createLibroDto: CreateLibroDto): Promise<Libro> {
    this.validarDisponibilidad(
      createLibroDto.cantidad,
      createLibroDto.disponible
    );

    // Normaliza textos antes de guardarlos en la base de datos.
    const nuevoLibro = new Libro();
    nuevoLibro.ISBN = createLibroDto.ISBN.trim();
    nuevoLibro.titulo = createLibroDto.titulo.trim();
    nuevoLibro.autor = createLibroDto.autor.trim();
    nuevoLibro.editorial =
      createLibroDto.editorial?.trim() || null;
    nuevoLibro.categoria = createLibroDto.categoria.trim();
    nuevoLibro.anio = createLibroDto.anio ?? null;
    nuevoLibro.cantidad = createLibroDto.cantidad;
    nuevoLibro.disponible = createLibroDto.disponible;

    return await this.libroRepository.save(nuevoLibro);
  }

  // Lista los libros ordenados por ID para mantener una vista estable.
  async obtenerTodos(): Promise<Libro[]> {
    return await this.libroRepository.find({
      order: {
        id_libro: 'ASC'
      }
    });
  }

  // Busca un libro por ID y lanza 404 si no existe.
  async obtenerPorId(id: number): Promise<Libro> {
    const libro = await this.libroRepository.findOneBy({
      id_libro: id
    });

    if (!libro) {
      throw new NotFoundException(
        `No se encontro un libro con el ID ${id}`
      );
    }

    return libro;
  }

  // Actualiza los campos enviados conservando los valores no incluidos.
  async actualizar(
    id: number,
    datosLibro: Partial<CreateLibroDto>
  ): Promise<Libro> {
    const libro = await this.obtenerPorId(id);
    const cantidad = datosLibro.cantidad ?? libro.cantidad;
    const disponible = datosLibro.disponible ?? libro.disponible;

    // Revalida cantidades despues de combinar datos nuevos y existentes.
    this.validarDisponibilidad(cantidad, disponible);

    Object.assign(libro, {
      ...datosLibro,
      ISBN: datosLibro.ISBN?.trim() ?? libro.ISBN,
      titulo: datosLibro.titulo?.trim() ?? libro.titulo,
      autor: datosLibro.autor?.trim() ?? libro.autor,
      editorial:
        datosLibro.editorial === undefined
          ? libro.editorial
          : datosLibro.editorial?.trim() || null,
      categoria: datosLibro.categoria?.trim() ?? libro.categoria,
      anio:
        datosLibro.anio === undefined
          ? libro.anio
          : datosLibro.anio,
      cantidad,
      disponible
    });

    return await this.libroRepository.save(libro);
  }

  // Elimina un libro y valida que realmente exista.
  async eliminar(id: number): Promise<void> {
    const resultado = await this.libroRepository.delete({
      id_libro: id
    });

    if (resultado.affected === 0) {
      throw new NotFoundException(
        `No se encontro un libro con el ID ${id}`
      );
    }
  }

  // Evita que la cantidad disponible sea mayor que el total registrado.
  private validarDisponibilidad(
    cantidad: number | null,
    disponible: number | null
  ): void {
    if (
      cantidad !== null &&
      disponible !== null &&
      disponible > cantidad
    ) {
      throw new BadRequestException(
        'La cantidad disponible no puede ser mayor que la cantidad total'
      );
    }
  }
}

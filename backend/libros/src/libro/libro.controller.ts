import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post
} from '@nestjs/common';

import { CreateLibroDto } from './DTO/create-libro.dto';
import { LibroService } from './libro.service';

// Controlador que expone las rutas REST para administrar libros.
@Controller('libros')
export class LibroController {
  // Delega la logica de negocio al servicio de libros.
  constructor(
    private readonly libroService: LibroService
  ) {}

  // Registra un nuevo libro en el catalogo.
  @Post()
  crear(
    @Body() createLibroDto: CreateLibroDto
  ) {
    return this.libroService.crear(createLibroDto);
  }

  // Devuelve todos los libros registrados.
  @Get()
  obtenerTodos() {
    return this.libroService.obtenerTodos();
  }

  // Busca un libro por su identificador numerico.
  @Get(':id')
  obtenerPorId(
    @Param('id', ParseIntPipe) id: number
  ) {
    return this.libroService.obtenerPorId(id);
  }

  // Actualiza parcialmente los datos de un libro existente.
  @Patch(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() createLibroDto: Partial<CreateLibroDto>
  ) {
    return this.libroService.actualizar(
      id,
      createLibroDto
    );
  }

  // Elimina un libro del catalogo por ID.
  @Delete(':id')
  eliminar(
    @Param('id', ParseIntPipe) id: number
  ) {
    return this.libroService.eliminar(id);
  }
}

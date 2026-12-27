import {Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';

import { CreatePrestamoDto } from './DTO/create-prestamo.dto';
import { PrestamoService } from './prestamo.service';

// Controlador que expone las rutas REST para gestionar prestamos.
@Controller('prestamos')
export class PrestamoController {
  // Delega la logica de negocio al servicio de prestamos.
  constructor(
    private readonly prestamoService: PrestamoService,
  ) {}

  // Recibe los datos validados y registra un nuevo prestamo.
  // funcion para registrar un prestamo
  @Post()
  crear(
    @Body() createPrestamoDto: CreatePrestamoDto,
  ) {
    return this.prestamoService.crear(createPrestamoDto);
  }

  // Lista todos los prestamos registrados.
  // funcion para obtener todos los prestamos
  @Get()
  obtenerTodos() {
    return this.prestamoService.obtenerTodos();
  }

  // Lista los prestamos pertenecientes a un usuario especifico.
  @Get('usuario/:usuarioId')
  obtenerPorUsuario(
    @Param('usuarioId', ParseIntPipe)
    usuarioId: number,
  ){
    return this.prestamoService.obtenerPorUsuario(usuarioId);
  }

  // Busca un prestamo por su identificador.
  // funcion para obtener los prestamos por ID
  @Get(':id')
  obtenerPorId(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.prestamoService.obtenerPorId(id);
  }

  // Actualiza solo el estado del prestamo.
  @Patch(':id')
  actualizarEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body('estado') estado: string,
  ) {
    return this.prestamoService.actualizarEstado(id, estado);
  }

  // Elimina un prestamo por ID.
  @Delete(':id')
  eliminar(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.prestamoService.eliminar(id);
  }
}

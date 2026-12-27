import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';

import { UsuarioService } from './usuario.service';
import { CreateUsuarioDto } from './DTO/create-usuario.dto';
import { LoginUsuarioDto } from './DTO/login-usuario.dto';

// Controlador que expone las rutas REST del microservicio de usuarios.
@Controller('usuarios')
export class UsuarioController {

  // Delega la logica de negocio al servicio.
  constructor(
    private readonly usuariosService: UsuarioService,
  ) {}

  // Registra un usuario nuevo.
  @Post()
  crear(
    @Body() createUsuarioDto: CreateUsuarioDto,
  ) {
    return this.usuariosService.crear(createUsuarioDto);
  }

  // Valida las credenciales de inicio de sesion.
  @Post('login')
  iniciarSesion(
    @Body() loginUsuarioDto: LoginUsuarioDto,
  ) {
    return this.usuariosService.iniciarSesion(
      loginUsuarioDto
    );
  }

  // Lista todos los usuarios registrados.
  @Get()
  obtenerTodos() {
    return this.usuariosService.obtenerTodos();
  }

  // Obtiene un usuario por cedula; ParseIntPipe valida que sea numerica.
  @Get(':id')
  obtenerUno(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.usuariosService.obtenerPorId(id);
  }
}

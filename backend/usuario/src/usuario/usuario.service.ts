import { Injectable, ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from './Entities/usuario.entity';
import { CreateUsuarioDto } from './DTO/create-usuario.dto';
import { LoginUsuarioDto } from './DTO/login-usuario.dto';

// Servicio con la logica de negocio de usuarios.
@Injectable()
export class UsuarioService {

  // Repositorio usado para consultar y guardar usuarios en la base de datos.
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  // Crea un usuario validando duplicados y encriptando la contrasena.
  async crear(createUsuarioDto: CreateUsuarioDto): Promise<Usuario> {

    // Normaliza el correo para comparar y guardar de forma consistente.
    const correoNormalizado =
      createUsuarioDto.correo.trim().toLowerCase();

    const existeCedula = await this.usuarioRepository.findOne({
      where: {
        id_usuario_cedula: createUsuarioDto.id_usuario_cedula
      }
    });

    if (existeCedula) {
      throw new ConflictException(
        'Ya existe un usuario con esa cédula.'
      );
    }

    const existeCorreo = await this.usuarioRepository.findOne({
      where: {
        correo: correoNormalizado
      }
    });

    if (existeCorreo) {
      throw new ConflictException(
        'Ya existe un usuario con ese correo.'
      );
    }

    // Encripta la contrasena antes de persistirla.
    const passwordEncriptado = await bcrypt.hash(
      createUsuarioDto.password,
      10
    );

    const usuario = this.usuarioRepository.create({
      ...createUsuarioDto,
      correo: correoNormalizado,
      password: passwordEncriptado
    });

    return await this.usuarioRepository.save(usuario);
  }

  // Autentica al usuario comparando la contrasena enviada con el hash guardado.
  async iniciarSesion(loginUsuarioDto: LoginUsuarioDto) {

    const correoNormalizado =
      loginUsuarioDto.correo.trim().toLowerCase();

    // Se incluye password manualmente porque la entidad lo oculta por defecto.
    const usuario = await this.usuarioRepository
      .createQueryBuilder('usuario')
      .addSelect('usuario.password')
      .where('LOWER(usuario.correo) = LOWER(:correo)', {
        correo: correoNormalizado
      })
      .getOne();

    if (!usuario) {
      throw new UnauthorizedException(
        'Correo o contraseña incorrectos.'
      );
    }

    const passwordCorrecto = await bcrypt.compare(
      loginUsuarioDto.password,
      usuario.password
    );

    if (!passwordCorrecto) {
      throw new UnauthorizedException(
        'Correo o contraseña incorrectos.'
      );
    }

    // Retira el password antes de construir la respuesta.
    const {
      password,
      ...usuarioSinPassword
    } = usuario;

    return {
      mensaje: 'Inicio de sesión correcto.',
      usuario: usuarioSinPassword
    };
  }

  // Devuelve todos los usuarios sin incluir la contrasena.
  async obtenerTodos(): Promise<Usuario[]> {
    return await this.usuarioRepository.find();
  }

  // Busca un usuario por cedula y responde con 404 si no existe.
  async obtenerPorId(id: number): Promise<Usuario> {

    const usuario = await this.usuarioRepository.findOne({
      where: {
        id_usuario_cedula: id
      }
    });

    if (!usuario) {
      throw new NotFoundException(
        `El usuario con el ID ${id} no existe`
      );
    }

    return usuario;
  }
}

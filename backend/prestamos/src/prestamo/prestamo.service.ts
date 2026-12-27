import { HttpService } from '@nestjs/axios';
import {BadGatewayException, BadRequestException, Injectable, NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';
import { Repository } from 'typeorm';

import { CreatePrestamoDto } from './DTO/create-prestamo.dto';
import { Prestamo } from './Entities/prestamo.entity';

interface UsuarioResponse {
  id_usuario_cedula: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
}

// Estructura esperada al consultar el microservicio de libros.
interface LibroResponse {
  id_libro: number;
  ISBN: string;
  titulo: string;
  autor: string;
  editorial: string;
  categoria: string;
  anio: number;
  cantidad: number;
  disponible: number;
}

// Servicio con la logica de negocio para registrar y consultar prestamos.
@Injectable()
export class PrestamoService {
  // Inyecta el repositorio de prestamos y el cliente HTTP para consultar otros microservicios.
  constructor(
    @InjectRepository(Prestamo)
    private readonly prestamoRepository: Repository<Prestamo>,

    private readonly httpService: HttpService,
  ) {}

  // Crea un prestamo validando fechas, usuario existente y libro disponible.
  async crear(
    createPrestamoDto: CreatePrestamoDto,
  ): Promise<Prestamo> {
    const {
      usuario_id,
      libro_id,
      fecha_prestamo,
      fecha_devolucion,
    } = createPrestamoDto;

    // Validar que la fecha de devolución sea posterior
    // o igual a la fecha del préstamo.
    const fechaPrestamo = new Date(fecha_prestamo);
    const fechaDevolucion = new Date(fecha_devolucion);

    if (fechaDevolucion < fechaPrestamo) {
      throw new BadRequestException(
        'La fecha de devolución no puede ser anterior a la fecha del préstamo',
      );
    }

    // Verificar que el usuario exista.
    await this.validarUsuario(usuario_id);

    // Verificar que el libro exista y tenga ejemplares disponibles.
    const libro = await this.validarLibro(libro_id);

    if (libro.disponible <= 0) {
      throw new BadRequestException(
        `El libro "${libro.titulo}" no tiene ejemplares disponibles`,
      );
    }

    // Si no llega estado desde el frontend, se registra como PRESTADO.
    const nuevoPrestamo = this.prestamoRepository.create({
      ...createPrestamoDto,
      estado: createPrestamoDto.estado ?? 'PRESTADO',
    });

    return await this.prestamoRepository.save(nuevoPrestamo);
  }

  // Consulta el microservicio de usuarios para confirmar que la cedula existe.
  private async validarUsuario(
    usuarioId: number,
  ): Promise<UsuarioResponse> {
    try {
      // Convierte el Observable de HttpService en una promesa para usar async/await.
      const respuesta = await firstValueFrom(
        this.httpService.get<UsuarioResponse>(
          `http://127.0.0.1:3000/usuarios/${usuarioId}`,
        ),
      );

      return respuesta.data;
    } catch (error: unknown) {
      // Si usuarios responde 404, se propaga como usuario no encontrado.
      if (
        error instanceof AxiosError &&
        error.response?.status === 404
      ) {
        throw new NotFoundException(
          `El usuario con el ID ${usuarioId} no existe`,
        );
      }

      throw new BadGatewayException(
        'No se pudo establecer comunicación con el microservicio de usuarios',
      );
    }
  }

  // Consulta el microservicio de libros para confirmar que el libro existe.
  private async validarLibro(
    libroId: number,
  ): Promise<LibroResponse> {
    try {
      // Convierte el Observable de HttpService en una promesa para usar async/await.
      const respuesta = await firstValueFrom(
        this.httpService.get<LibroResponse>(
          `http://127.0.0.1:3002/libros/${libroId}`,
        ),
      );

      return respuesta.data;
    } catch (error: unknown) {
      // Si libros responde 404, se propaga como libro no encontrado.
      if (
        error instanceof AxiosError &&
        error.response?.status === 404
      ) {
        throw new NotFoundException(
          `El libro con el ID ${libroId} no existe`,
        );
      }

      throw new BadGatewayException(
        'No se pudo establecer comunicación con el microservicio de libros',
      );
    }
  }

  // Devuelve todos los prestamos ordenados por ID ascendente.
  async obtenerTodos(): Promise<Prestamo[]> {
    return await this.prestamoRepository.find({
      order: {
        id_prestamo: 'ASC',
      },
    });
  }

  // Busca un prestamo por ID y lanza 404 si no existe.
  async obtenerPorId(id: number): Promise<Prestamo> {
    const prestamo = await this.prestamoRepository.findOneBy({
      id_prestamo: id,
    });

    if (!prestamo) {
      throw new NotFoundException(
        `No se encontró un préstamo con el ID ${id}`,
      );
    }

    return prestamo;
  }

  // Devuelve los prestamos asociados a un usuario existente.
  async obtenerPorUsuario(
    usuarioId: number,
  ): Promise<Prestamo[]> {
    // Primero verificamos que el usuario exista.
    await this.validarUsuario(usuarioId);

    return await this.prestamoRepository.find({
      where: {
        usuario_id: usuarioId,
      },
      order: {
        id_prestamo: 'DESC',
      },
    });
  }

  // Cambia el estado de un prestamo validando que sea un estado permitido.
  async actualizarEstado(
    id: number,
    estado: string,
  ): Promise<Prestamo> {
    // Estados reconocidos por el flujo del sistema.
    const estadosPermitidos = [
      'PENDIENTE',
      'PRESTADO',
      'DEVUELTO',
      'ATRASADO',
    ];

    if (!estadosPermitidos.includes(estado)) {
      throw new BadRequestException(
        'El estado del prestamo no es valido',
      );
    }

    const prestamo = await this.obtenerPorId(id);
    prestamo.estado = estado;

    return await this.prestamoRepository.save(prestamo);
  }

  // Elimina un prestamo y valida que el registro exista.
  async eliminar(id: number): Promise<void> {
    const resultado = await this.prestamoRepository.delete({
      id_prestamo: id,
    });

    if (resultado.affected === 0) {
      throw new NotFoundException(
        `No se encontro un prestamo con el ID ${id}`,
      );
    }
  }
}

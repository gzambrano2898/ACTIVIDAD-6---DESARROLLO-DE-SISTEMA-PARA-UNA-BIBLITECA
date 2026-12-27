import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { finalize, timeout } from 'rxjs';

import {
  CrearUsuario,
  Usuario,
  UsuarioService
} from '../../services/usuario';

interface NuevoUsuario {
  // Modelo usado por el modal interno de registro de usuarios.
  id_usuario_cedula: number | null;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  password: string;
}

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [
    FormsModule
  ],
  templateUrl: './usuarios.html',
})
export class Usuarios implements OnInit {

  // Lista original y lista filtrada para busqueda local.
  usuarios: Usuario[] = [];
  usuariosFiltrados: Usuario[] = [];

  textoBusqueda = '';
  cargando = false;
  mensajeError = '';

  modalNuevoUsuarioAbierto = false;
  guardandoUsuario = false;
  mensajeFormulario = '';

  nuevoUsuario: NuevoUsuario = this.crearFormularioVacio();

  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Carga usuarios al entrar en la seccion.
    this.cargarUsuarios();
  }

  crearFormularioVacio(): NuevoUsuario {
    // Restaura el formulario a valores vacios.
    return {
      id_usuario_cedula: null,
      nombre: '',
      apellido: '',
      correo: '',
      telefono: '',
      password: ''
    };
  }

  cargarUsuarios(): void {
    // Consulta el microservicio de usuarios para llenar la tabla.
    this.cargando = true;
    this.mensajeError = '';

    this.usuarioService.obtenerTodos().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
        this.usuariosFiltrados = usuarios;
        this.cargando = false;
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error(
          'Error al obtener los usuarios:',
          error
        );

        this.mensajeError =
          'No se pudieron cargar los usuarios.';

        this.cargando = false;
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  abrirModalNuevoUsuario(): void {
    // Abre el formulario de nuevo usuario limpio.
    this.nuevoUsuario = this.crearFormularioVacio();
    this.mensajeFormulario = '';
    this.modalNuevoUsuarioAbierto = true;
  }

  cerrarModalNuevoUsuario(): void {
    // Bloquea el cierre mientras se esta guardando.
    if (this.guardandoUsuario) {
      return;
    }

    this.modalNuevoUsuarioAbierto = false;
    this.mensajeFormulario = '';
  }

  registrarUsuario(): void {
    // Valida los campos principales antes de enviar al backend.
    if (this.guardandoUsuario) {
      return;
    }

    this.mensajeFormulario = '';

    const cedula = Number(
      this.nuevoUsuario.id_usuario_cedula
    );

    if (
      Number.isNaN(cedula) ||
      cedula <= 0
    ) {
      this.mensajeFormulario =
        'Ingresa una cedula valida.';
      return;
    }

    if (
      !this.nuevoUsuario.nombre.trim() ||
      !this.nuevoUsuario.apellido.trim() ||
      !this.nuevoUsuario.correo.trim() ||
      !this.nuevoUsuario.telefono.trim() ||
      !this.nuevoUsuario.password.trim()
    ) {
      this.mensajeFormulario =
        'Completa todos los campos obligatorios.';
      return;
    }

    if (this.nuevoUsuario.password.length < 6) {
      this.mensajeFormulario =
        'La contrasena debe tener al menos 6 caracteres.';
      return;
    }

    const usuarioARegistrar: CrearUsuario = {
      // Normaliza datos para mantener consistencia con backend.
      id_usuario_cedula: cedula,
      nombre: this.nuevoUsuario.nombre.trim(),
      apellido: this.nuevoUsuario.apellido.trim(),
      correo: this.nuevoUsuario.correo
        .trim()
        .toLowerCase(),
      telefono: this.nuevoUsuario.telefono.trim(),
      password: this.nuevoUsuario.password
    };

    this.guardandoUsuario = true;

    this.usuarioService
      // La peticion se corta si el backend demora demasiado.
      .registrarUsuario(usuarioARegistrar)
      .pipe(
        timeout(15000),
        finalize(() => {
          this.guardandoUsuario = false;
        })
      )
      .subscribe({
        next: () => {
          this.modalNuevoUsuarioAbierto = false;
          this.nuevoUsuario = this.crearFormularioVacio();
          this.cargarUsuariosActualizados();
          this.changeDetectorRef.detectChanges();
        },
        error: (error) => {
          console.error(
            'Error al registrar el usuario:',
            error
          );

          if (error?.name === 'TimeoutError') {
            this.mensajeFormulario =
              'El servidor tardo demasiado en responder. Verifica que el microservicio de usuarios este ejecutandose.';
            return;
          }

          if (error?.status === 0) {
            this.mensajeFormulario =
              'No se pudo conectar con el servidor de usuarios.';
            return;
          }

          this.mensajeFormulario =
            Array.isArray(error?.error?.message)
              ? error.error.message.join(', ')
              : error?.error?.message ??
                'No se pudo registrar el usuario.';

          this.changeDetectorRef.detectChanges();
        }
      });
  }

  cargarUsuariosActualizados(): void {
    // Refresca la tabla despues de registrar.
    this.cargando = true;

    this.usuarioService.obtenerTodos().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
        this.usuariosFiltrados = usuarios;
        this.textoBusqueda = '';
        this.cargando = false;
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error(
          'Error al actualizar usuarios:',
          error
        );

        this.mensajeError =
          'El usuario fue registrado, pero no se pudo actualizar la lista.';

        this.cargando = false;
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  buscarUsuarios(): void {
    // Filtra por cedula, nombre, correo o telefono.
    const busqueda = this.textoBusqueda
      .trim()
      .toLowerCase();

    if (!busqueda) {
      this.usuariosFiltrados = this.usuarios;
      return;
    }

    this.usuariosFiltrados = this.usuarios.filter(
      (usuario) =>
        usuario.id_usuario_cedula
          .toString()
          .includes(busqueda) ||
        usuario.nombre.toLowerCase().includes(busqueda) ||
        usuario.apellido.toLowerCase().includes(busqueda) ||
        usuario.correo.toLowerCase().includes(busqueda) ||
        usuario.telefono.toLowerCase().includes(busqueda)
    );
  }

  obtenerNombreCompleto(usuario: Usuario): string {
    // Une nombre y apellido para mostrarlo en tabla.
    return `${usuario.nombre} ${usuario.apellido}`.trim();
  }

  obtenerIniciales(usuario: Usuario): string {
    // Genera iniciales para el avatar de cada usuario.
    const nombre = usuario.nombre.trim();
    const apellido = usuario.apellido.trim();

    return (
      `${nombre.charAt(0)}${apellido.charAt(0)}`
        .toUpperCase() ||
      'US'
    );
  }

  formatearFecha(fecha: string): string {
    // Convierte la fecha ISO del backend a formato local de Ecuador.
    const fechaConvertida = new Date(fecha);

    if (Number.isNaN(fechaConvertida.getTime())) {
      return 'Sin fecha';
    }

    return fechaConvertida.toLocaleDateString('es-EC');
  }
}

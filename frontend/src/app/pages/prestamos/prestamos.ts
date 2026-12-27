import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  catchError,
  finalize,
  forkJoin,
  of,
  timeout
} from 'rxjs';

import { Libro } from '../../interfaces/libro';
import { LibroService } from '../../services/libro';
import {
  CrearPrestamo,
  Prestamo,
  PrestamoService
} from '../../services/prestamo';
import {
  Usuario,
  UsuarioService
} from '../../services/usuario';

interface NuevoPrestamo {
  // Modelo local del formulario para registrar prestamos.
  usuario_id: number | null;
  libro_id: number | null;
  fecha_prestamo: string;
  fecha_devolucion: string;
}

@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [
    FormsModule
  ],
  templateUrl: './prestamos.html',
})
export class Prestamos implements OnInit {

  // Datos principales y datos relacionados para mostrar nombres en vez de solo IDs.
  prestamos: Prestamo[] = [];
  prestamosFiltrados: Prestamo[] = [];
  usuarios: Usuario[] = [];
  libros: Libro[] = [];

  textoBusqueda = '';
  cargando = false;
  mensajeError = '';

  modalNuevoPrestamoAbierto = false;
  guardandoPrestamo = false;
  mensajeFormulario = '';

  nuevoPrestamo: NuevoPrestamo = this.crearFormularioVacio();

  constructor(
    private readonly prestamoService: PrestamoService,
    private readonly usuarioService: UsuarioService,
    private readonly libroService: LibroService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Carga prestamos, usuarios y libros al abrir la seccion.
    this.cargarDatos();
  }

  crearFormularioVacio(): NuevoPrestamo {
    // Propone fechas por defecto: hoy y devolucion a 7 dias.
    const hoy = new Date();
    const devolucion = new Date();
    devolucion.setDate(hoy.getDate() + 7);

    return {
      usuario_id: null,
      libro_id: null,
      fecha_prestamo: this.formatearFechaInput(hoy),
      fecha_devolucion: this.formatearFechaInput(devolucion)
    };
  }

  cargarDatos(): void {
    // Carga en paralelo prestamos y catalogos necesarios para los selects.
    this.cargando = true;
    this.mensajeError = '';

    forkJoin({
      prestamos: this.prestamoService.obtenerTodos().pipe(
        catchError((error) => {
          console.error('Error al obtener prestamos:', error);
          this.mensajeError =
            'No se pudieron cargar los prestamos.';
          return of([]);
        })
      ),
      usuarios: this.usuarioService.obtenerTodos().pipe(
        catchError((error) => {
          console.error('Error al obtener usuarios:', error);
          return of([]);
        })
      ),
      libros: this.libroService.obtenerTodos().pipe(
        catchError((error) => {
          console.error('Error al obtener libros:', error);
          return of([]);
        })
      )
    })
      .pipe(
        finalize(() => {
          this.cargando = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe(({
        prestamos,
        usuarios,
        libros
      }) => {
        this.prestamos = prestamos;
        this.prestamosFiltrados = prestamos;
        this.usuarios = usuarios;
        this.libros = libros;
        this.changeDetectorRef.detectChanges();
      });
  }

  abrirModalNuevoPrestamo(): void {
    // Abre el formulario con fechas iniciales.
    this.nuevoPrestamo = this.crearFormularioVacio();
    this.mensajeFormulario = '';
    this.modalNuevoPrestamoAbierto = true;
  }

  cerrarModalNuevoPrestamo(): void {
    // Evita cerrar el modal durante el guardado.
    if (this.guardandoPrestamo) {
      return;
    }

    this.modalNuevoPrestamoAbierto = false;
    this.mensajeFormulario = '';
  }

  registrarPrestamo(): void {
    // Valida usuario, libro, fechas y disponibilidad antes de enviar.
    if (this.guardandoPrestamo) {
      return;
    }

    this.mensajeFormulario = '';

    const usuarioId = Number(this.nuevoPrestamo.usuario_id);
    const libroId = Number(this.nuevoPrestamo.libro_id);

    if (
      Number.isNaN(usuarioId) ||
      usuarioId <= 0 ||
      Number.isNaN(libroId) ||
      libroId <= 0
    ) {
      this.mensajeFormulario =
        'Selecciona un usuario y un libro.';
      return;
    }

    if (
      !this.nuevoPrestamo.fecha_prestamo ||
      !this.nuevoPrestamo.fecha_devolucion
    ) {
      this.mensajeFormulario =
        'Selecciona las fechas del prestamo.';
      return;
    }

    if (
      new Date(this.nuevoPrestamo.fecha_devolucion) <
      new Date(this.nuevoPrestamo.fecha_prestamo)
    ) {
      this.mensajeFormulario =
        'La fecha de devolucion no puede ser anterior a la fecha del prestamo.';
      return;
    }

    const libroSeleccionado = this.libros.find(
      // Busca el libro para validar stock desde los datos cargados.
      (libro) => libro.id_libro === libroId
    );

    if ((libroSeleccionado?.disponible ?? 0) <= 0) {
      this.mensajeFormulario =
        'El libro seleccionado no tiene ejemplares disponibles.';
      return;
    }

    const prestamoARegistrar: CrearPrestamo = {
      // El frontend envia PRESTADO como estado inicial.
      usuario_id: usuarioId,
      libro_id: libroId,
      fecha_prestamo: this.nuevoPrestamo.fecha_prestamo,
      fecha_devolucion: this.nuevoPrestamo.fecha_devolucion,
      estado: 'PRESTADO'
    };

    this.guardandoPrestamo = true;

    this.prestamoService
      .crear(prestamoARegistrar)
      .pipe(
        timeout(15000),
        finalize(() => {
          this.guardandoPrestamo = false;
        })
      )
      .subscribe({
        next: () => {
          this.modalNuevoPrestamoAbierto = false;
          this.nuevoPrestamo = this.crearFormularioVacio();
          this.cargarDatos();
          this.changeDetectorRef.detectChanges();
        },
        error: (error) => {
          console.error(
            'Error al registrar el prestamo:',
            error
          );

          if (error?.name === 'TimeoutError') {
            this.mensajeFormulario =
              'El servidor tardo demasiado en responder.';
            return;
          }

          if (error?.status === 0) {
            this.mensajeFormulario =
              'No se pudo conectar con el servidor de prestamos.';
            return;
          }

          this.mensajeFormulario =
            Array.isArray(error?.error?.message)
              ? error.error.message.join(', ')
              : error?.error?.message ??
                'No se pudo registrar el prestamo.';

          this.changeDetectorRef.detectChanges();
        }
      });
  }

  cambiarEstado(
    prestamo: Prestamo,
    estado: string
  ): void {
    // Actualiza el estado y luego recarga la tabla para reflejar el cambio.
    this.prestamoService
      .actualizarEstado(prestamo.id_prestamo, estado)
      .subscribe({
        next: () => {
          this.cargarDatos();
        },
        error: (error) => {
          console.error(
            'Error al actualizar estado:',
            error
          );

          this.mensajeError =
            'No se pudo actualizar el estado del prestamo.';
          this.changeDetectorRef.detectChanges();
        }
      });
  }

  eliminarPrestamo(prestamo: Prestamo): void {
    // Confirma antes de eliminar un prestamo.
    const confirmar = window.confirm(
      `Eliminar el prestamo #${prestamo.id_prestamo}?`
    );

    if (!confirmar) {
      return;
    }

    this.prestamoService
      .eliminar(prestamo.id_prestamo)
      .subscribe({
        next: () => {
          this.cargarDatos();
        },
        error: (error) => {
          console.error(
            'Error al eliminar prestamo:',
            error
          );

          this.mensajeError =
            'No se pudo eliminar el prestamo.';
          this.changeDetectorRef.detectChanges();
        }
      });
  }

  buscarPrestamos(): void {
    // Filtra en memoria por ID, usuario, libro o estado.
    const busqueda = this.textoBusqueda
      .trim()
      .toLowerCase();

    if (!busqueda) {
      this.prestamosFiltrados = this.prestamos;
      return;
    }

    this.prestamosFiltrados = this.prestamos.filter(
      (prestamo) =>
        prestamo.id_prestamo.toString().includes(busqueda) ||
        prestamo.usuario_id.toString().includes(busqueda) ||
        prestamo.libro_id.toString().includes(busqueda) ||
        this.obtenerNombreUsuario(prestamo.usuario_id)
          .toLowerCase()
          .includes(busqueda) ||
        this.obtenerTituloLibro(prestamo.libro_id)
          .toLowerCase()
          .includes(busqueda) ||
        (prestamo.estado ?? '')
          .toLowerCase()
          .includes(busqueda)
    );
  }

  obtenerNombreUsuario(usuarioId: number): string {
    // Resuelve el nombre del usuario desde el arreglo cargado.
    const usuario = this.usuarios.find(
      (item) => item.id_usuario_cedula === usuarioId
    );

    if (!usuario) {
      return `Usuario ${usuarioId}`;
    }

    return `${usuario.nombre} ${usuario.apellido}`.trim();
  }

  obtenerTituloLibro(libroId: number): string {
    // Resuelve el titulo del libro desde el catalogo cargado.
    const libro = this.libros.find(
      (item) => item.id_libro === libroId
    );

    return libro?.titulo ?? `Libro ${libroId}`;
  }

  obtenerEstado(prestamo: Prestamo): string {
    // Devuelve un valor visible incluso cuando el backend envia null.
    return prestamo.estado || 'SIN ESTADO';
  }

  formatearFecha(fecha: string): string {
    // Da formato local a las fechas de prestamo/devolucion.
    const fechaConvertida = new Date(fecha);

    if (Number.isNaN(fechaConvertida.getTime())) {
      return 'Sin fecha';
    }

    return fechaConvertida.toLocaleDateString('es-EC');
  }

  private formatearFechaInput(fecha: Date): string {
    // Convierte Date al formato requerido por input type=date.
    return fecha.toISOString().slice(0, 10);
  }
}

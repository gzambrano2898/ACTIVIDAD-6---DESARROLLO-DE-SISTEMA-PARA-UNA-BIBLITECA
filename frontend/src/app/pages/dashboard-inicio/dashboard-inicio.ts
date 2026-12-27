import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  catchError,
  finalize,
  forkJoin,
  of
} from 'rxjs';

import { UsuarioService } from '../../services/usuario';
import { LibroService } from '../../services/libro';
import { PrestamoService } from '../../services/prestamo';

interface UsuarioSesion {
  // Datos minimos del usuario usado para el saludo.
  nombre?: string;
  apellido?: string;
  correo?: string;
}

interface Estadistica {
  // Tarjeta numerica del resumen del dashboard.
  titulo: string;
  cantidad: number;
  descripcion: string;
  tendencia: string;
  tipo:
    | 'libros'
    | 'usuarios'
    | 'prestamos'
    | 'vencidos';
}

interface PrestamoReciente {
  // Fila resumida para la tabla de ultimos prestamos.
  codigo: string;
  usuario: string;
  iniciales: string;
  libro: string;
  fecha: string;
  estado: string;
}

@Component({
  selector: 'app-dashboard-inicio',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './dashboard-inicio.html'
})
export class DashboardInicio implements OnInit {

  // Usuario mostrado en el banner de bienvenida.
  usuario: UsuarioSesion | null = null;

  cargandoDashboard = false;
  mensajeError = '';
  erroresServicios: string[] = [];

  estadisticas: Estadistica[] = [
    {
      titulo: 'Total de libros',
      cantidad: 0,
      descripcion: 'Libros registrados',
      tendencia: 'Catálogo',
      tipo: 'libros'
    },
    {
      titulo: 'Usuarios',
      cantidad: 0,
      descripcion: 'Usuarios registrados',
      tendencia: 'Activos',
      tipo: 'usuarios'
    },
    {
      titulo: 'Préstamos activos',
      cantidad: 0,
      descripcion: 'Actualmente prestados',
      tendencia: 'En curso',
      tipo: 'prestamos'
    },
    {
      titulo: 'Préstamos vencidos',
      cantidad: 0,
      descripcion: 'Requieren seguimiento',
      tendencia: 'Revisar',
      tipo: 'vencidos'
    }
  ];

  prestamosRecientes: PrestamoReciente[] = [];

  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly libroService: LibroService,
    private readonly prestamoService: PrestamoService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Carga datos locales del usuario y estadisticas desde los microservicios.
    this.cargarUsuario();
    this.cargarDatosDashboard();
  }

  cargarUsuario(): void {
    // Lee el usuario guardado por Login o Registro de sesion.
    const usuarioGuardado =
      localStorage.getItem('usuario') ??
      sessionStorage.getItem('usuario');

    if (!usuarioGuardado) {
      return;
    }

    try {
      this.usuario = JSON.parse(
        usuarioGuardado
      );
    } catch (error) {
      console.error(
        'No se pudo cargar el usuario:',
        error
      );
    }
  }

  cargarDatosDashboard(): void {
    // Consulta usuarios, libros y prestamos en paralelo para construir el resumen.
    this.cargandoDashboard = true;
    this.mensajeError = '';
    this.erroresServicios = [];

    forkJoin({
      libros:
        this.libroService.obtenerTodos().pipe(
          catchError((error) => {
            console.error(
              'Error al cargar libros:',
              error
            );

            this.erroresServicios.push('libros');
            return of([]);
          })
        ),

      usuarios:
        this.usuarioService.obtenerTodos().pipe(
          catchError((error) => {
            console.error(
              'Error al cargar usuarios:',
              error
            );

            this.erroresServicios.push('usuarios');
            return of([]);
          })
        ),

      prestamos:
        this.prestamoService.obtenerTodos().pipe(
          catchError((error) => {
            console.error(
              'Error al cargar prestamos:',
              error
            );

            this.erroresServicios.push('prestamos');
            return of([]);
          })
        )
    })
      .pipe(
        finalize(() => {
          this.cargandoDashboard = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: ({
          libros,
          usuarios,
          prestamos
        }) => {

          const prestamosActivos =
            prestamos.filter(
              (prestamo: any) => {
                // Se aceptan estados historicos del frontend y estados actuales del backend.
                const estado =
                  prestamo.estado
                    ?.trim()
                    .toUpperCase();

                return (
                  estado === 'PRESTADO' ||
                  estado === 'ACTIVO'
                );
              }
            );

          const prestamosVencidos =
            prestamos.filter(
              (prestamo: any) => {
                const estado =
                  prestamo.estado
                    ?.trim()
                    .toUpperCase();

                return (
                  estado === 'VENCIDO' ||
                  estado === 'ATRASADO'
                );
              }
            );

          this.estadisticas =
            this.estadisticas.map((estadistica) => {
              // Actualiza cada tarjeta segun el tipo definido en el arreglo base.
              if (estadistica.tipo === 'libros') {
                return {
                  ...estadistica,
                  cantidad: libros.length
                };
              }

              if (estadistica.tipo === 'usuarios') {
                return {
                  ...estadistica,
                  cantidad: usuarios.length
                };
              }

              if (estadistica.tipo === 'prestamos') {
                return {
                  ...estadistica,
                  cantidad: prestamosActivos.length
                };
              }

              if (estadistica.tipo === 'vencidos') {
                return {
                  ...estadistica,
                  cantidad: prestamosVencidos.length
                };
              }

              return estadistica;
            });

          this.prestamosRecientes =
            prestamos
              .slice(0, 5)
              .map((prestamo: any) => {
                // Combina IDs de prestamo con datos completos de usuario y libro.
                const usuarioPrestamo =
                  usuarios.find(
                    (usuario: any) =>
                      usuario.id_usuario_cedula ===
                      prestamo.usuario_id
                  );

                const libroPrestamo =
                  libros.find(
                    (libro: any) =>
                      libro.id_libro ===
                      prestamo.libro_id
                  );

                const nombreUsuario =
                  usuarioPrestamo
                    ? `${usuarioPrestamo.nombre} ${usuarioPrestamo.apellido}`.trim()
                    : prestamo.usuario_nombre ??
                      prestamo.nombre_usuario ??
                      `Usuario ${
                        prestamo.usuario_id ??
                        ''
                      }`;

                return {
                  codigo:
                    `PRE-${
                      prestamo.id_prestamo ??
                      prestamo.id ??
                      ''
                    }`,

                  usuario: nombreUsuario,

                  iniciales:
                    this.generarIniciales(
                      nombreUsuario
                    ),

                  libro:
                    libroPrestamo?.titulo ??
                    prestamo.libro_titulo ??
                    prestamo.titulo_libro ??
                    `Libro ${
                      prestamo.libro_id ??
                      ''
                    }`,

                  fecha:
                    this.formatearFecha(
                      prestamo.fecha_prestamo
                    ),

                  estado:
                    this.convertirEstado(
                      prestamo.estado
                    )
                };
              });

          if (this.erroresServicios.length > 0) {
            this.mensajeError =
              `No se pudieron cargar datos de: ${
                this.erroresServicios.join(', ')
              }.`;
          }

          this.changeDetectorRef.detectChanges();
        },
        error: (error) => {
          console.error(
            'Error al cargar el Dashboard:',
            error
          );

          this.mensajeError =
            'No se pudieron cargar todos los datos del Dashboard.';
          this.changeDetectorRef.detectChanges();
        }
      });
  }

  generarIniciales(
    nombreCompleto: string
  ): string {

    // Toma las dos primeras palabras del nombre para crear el avatar.
    return nombreCompleto
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(
        (palabra) =>
          palabra.charAt(0).toUpperCase()
      )
      .join('');
  }

  formatearFecha(
    fecha: string | null | undefined
  ): string {

    // Evita mostrar fechas invalidas cuando el backend devuelve null o texto inesperado.
    if (!fecha) {
      return 'Sin fecha';
    }

    const fechaConvertida =
      new Date(fecha);

    if (
      Number.isNaN(
        fechaConvertida.getTime()
      )
    ) {
      return fecha;
    }

    return fechaConvertida
      .toLocaleDateString('es-EC');
  }

  convertirEstado(
    estado: string | null | undefined
  ): string {

    // Convierte estados tecnicos del backend en etiquetas legibles para la UI.
    const estadoNormalizado =
      estado
        ?.trim()
        .toUpperCase();

    if (
      estadoNormalizado === 'PRESTADO' ||
      estadoNormalizado === 'ACTIVO'
    ) {
      return 'Activo';
    }

    if (
      estadoNormalizado === 'DEVUELTO' ||
      estadoNormalizado === 'FINALIZADO'
    ) {
      return 'Devuelto';
    }

    if (
      estadoNormalizado === 'VENCIDO' ||
      estadoNormalizado === 'ATRASADO'
    ) {
      return 'Vencido';
    }

    return estado || 'Sin estado';
  }
}

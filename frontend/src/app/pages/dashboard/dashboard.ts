import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import {
  catchError,
  forkJoin,
  of
} from 'rxjs';

import { Libro } from '../../interfaces/libro';
import { LibroService } from '../../services/libro';
import {
  Prestamo,
  PrestamoService
} from '../../services/prestamo';
import {
  Usuario,
  UsuarioService
} from '../../services/usuario';
import { ThemeService } from '../../services/theme';

interface UsuarioSesion {
  // Usuario almacenado en localStorage/sessionStorage tras iniciar sesion.
  id_usuario_cedula?: number;
  nombre?: string;
  apellido?: string;
  correo?: string;
  telefono?: string;
}

interface ResultadoBusqueda {
  // Resultado mostrado por el buscador global del dashboard.
  titulo: string;
  descripcion: string;
  ruta: string;
  tipo: string;
}

interface NotificacionSistema {
  // Notificacion calculada desde el estado de libros, usuarios y prestamos.
  titulo: string;
  detalle: string;
  ruta: string;
  tipo: 'info' | 'alerta' | 'error';
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet
  ],
  templateUrl: './dashboard.html'
})
export class Dashboard implements OnInit {

  // Estado principal del layout del dashboard.
  usuario: UsuarioSesion | null = null;
  menuMovilAbierto = false;
  menuLateralCompacto = false;
  textoBusquedaGeneral = '';
  resultadosBusqueda: ResultadoBusqueda[] = [];
  buscadorActivo = false;

  notificaciones: NotificacionSistema[] = [];
  panelNotificacionesAbierto = false;
  bannerVisible = true;
  modalCerrarSesionAbierto = false;
  modoOscuro = false;

  private libros: Libro[] = [];
  private usuarios: Usuario[] = [];
  private prestamos: Prestamo[] = [];

  constructor(
    private readonly router: Router,
    private readonly libroService: LibroService,
    private readonly usuarioService: UsuarioService,
    private readonly prestamoService: PrestamoService,
    private readonly themeService: ThemeService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {
    this.modoOscuro = this.themeService.modoOscuroActivo();
  }

  ngOnInit(): void {
    // Primero valida sesion local y luego carga datos para buscador/notificaciones.
    this.cargarUsuario();
    this.cargarDatosSistema();
  }

  cargarUsuario(): void {
    // Busca la sesion guardada segun la opcion "recordar sesion".
    const usuarioGuardado =
      localStorage.getItem('usuario') ??
      sessionStorage.getItem('usuario');

    if (!usuarioGuardado) {
      // Si no hay sesion local, redirige al login.
      this.router.navigate(['/login']);
      return;
    }

    try {
      this.usuario = JSON.parse(
        usuarioGuardado
      );
    } catch (error) {
      console.error(
        'No fue posible leer el usuario:',
        error
      );

      this.cerrarSesion();
    }
  }

  alternarMenuMovil(): void {
    // Abre o cierra el sidebar en pantallas pequenas.
    this.menuMovilAbierto =
      !this.menuMovilAbierto;
  }

  cerrarMenuMovil(): void {
    // Cierra el sidebar despues de navegar.
    this.menuMovilAbierto = false;
  }

  alternarMenuLateral(): void {
    // En escritorio conserva una barra de iconos al contraer la navegación.
    this.menuLateralCompacto = !this.menuLateralCompacto;
  }

  cargarDatosSistema(): void {
    // Recolecta datos de los tres microservicios para busqueda y alertas.
    const notificacionesServicio: NotificacionSistema[] = [];

    forkJoin({
      libros: this.libroService.obtenerTodos().pipe(
        catchError((error) => {
          // Si falla un servicio, se continua con arreglos vacios para no romper el layout.
          console.error('Error al cargar libros para el layout:', error);
          notificacionesServicio.push({
            titulo: 'Libros no disponibles',
            detalle: 'No se pudo conectar con el servicio de libros.',
            ruta: '/dashboard/libros',
            tipo: 'error'
          });
          return of([]);
        })
      ),
      usuarios: this.usuarioService.obtenerTodos().pipe(
        catchError((error) => {
          console.error('Error al cargar usuarios para el layout:', error);
          notificacionesServicio.push({
            titulo: 'Usuarios no disponibles',
            detalle: 'No se pudo conectar con el servicio de usuarios.',
            ruta: '/dashboard/usuarios',
            tipo: 'error'
          });
          return of([]);
        })
      ),
      prestamos: this.prestamoService.obtenerTodos().pipe(
        catchError((error) => {
          console.error('Error al cargar prestamos para el layout:', error);
          notificacionesServicio.push({
            titulo: 'Prestamos no disponibles',
            detalle: 'No se pudo conectar con el servicio de prestamos.',
            ruta: '/dashboard/prestamos',
            tipo: 'error'
          });
          return of([]);
        })
      )
    }).subscribe(({
      libros,
      usuarios,
      prestamos
    }) => {
      this.libros = libros;
      this.usuarios = usuarios;
      this.prestamos = prestamos;
      this.notificaciones = [
        ...notificacionesServicio,
        ...this.generarNotificaciones()
      ];
      this.buscarEnSistema();
      this.changeDetectorRef.detectChanges();
    });
  }

  generarNotificaciones(): NotificacionSistema[] {
    // Construye alertas visibles usando fechas de devolucion y disponibilidad.
    const notificaciones: NotificacionSistema[] = [];
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const prestamosAtrasados =
      this.prestamos.filter((prestamo) => {
        // Normaliza el estado para comparar sin depender de mayusculas/minusculas.
        const estado = prestamo.estado
          ?.trim()
          .toUpperCase();
        const fechaDevolucion =
          new Date(prestamo.fecha_devolucion);
        fechaDevolucion.setHours(0, 0, 0, 0);

        return (
          estado === 'ATRASADO' ||
          estado === 'VENCIDO' ||
          (
            fechaDevolucion < hoy &&
            estado !== 'DEVUELTO'
          )
        );
      });

    if (prestamosAtrasados.length > 0) {
      notificaciones.push({
        titulo: 'Prestamos pendientes de revision',
        detalle: `${prestamosAtrasados.length} prestamo(s) vencido(s) o atrasado(s).`,
        ruta: '/dashboard/prestamos',
        tipo: 'alerta'
      });
    }

    const librosSinStock =
      this.libros.filter(
        (libro) => (libro.disponible ?? 0) <= 0
      );

    if (librosSinStock.length > 0) {
      notificaciones.push({
        titulo: 'Libros sin disponibilidad',
        detalle: `${librosSinStock.length} libro(s) no tienen ejemplares disponibles.`,
        ruta: '/dashboard/libros',
        tipo: 'info'
      });
    }

    if (this.prestamos.length === 0) {
      notificaciones.push({
        titulo: 'Sin prestamos registrados',
        detalle: 'Todavia no existen movimientos de prestamos.',
        ruta: '/dashboard/prestamos',
        tipo: 'info'
      });
    }

    return notificaciones;
  }

  buscarEnSistema(): void {
    // Busca coincidencias entre modulos, libros, usuarios y prestamos cargados.
    const busqueda = this.textoBusquedaGeneral
      .trim()
      .toLowerCase();

    if (!busqueda) {
      this.resultadosBusqueda = [];
      return;
    }

    const resultados: ResultadoBusqueda[] = [
      // Entradas fijas para navegar rapido a los modulos principales.
      {
        titulo: 'Dashboard',
        descripcion: 'Resumen general del sistema',
        ruta: '/dashboard/inicio',
        tipo: 'Modulo'
      },
      {
        titulo: 'Gestion de libros',
        descripcion: 'Catalogo, registro y acciones de libros',
        ruta: '/dashboard/libros',
        tipo: 'Modulo'
      },
      {
        titulo: 'Gestion de usuarios',
        descripcion: 'Listado y registro de usuarios',
        ruta: '/dashboard/usuarios',
        tipo: 'Modulo'
      },
      {
        titulo: 'Gestion de prestamos',
        descripcion: 'Registro y control de prestamos',
        ruta: '/dashboard/prestamos',
        tipo: 'Modulo'
      },
      ...this.libros.map((libro) => ({
        titulo: libro.titulo,
        descripcion: `Libro - ${libro.autor} - ISBN ${libro.ISBN}`,
        ruta: '/dashboard/libros',
        tipo: 'Libro'
      })),
      ...this.usuarios.map((usuario) => ({
        titulo: `${usuario.nombre} ${usuario.apellido}`,
        descripcion: `Usuario - ${usuario.correo}`,
        ruta: '/dashboard/usuarios',
        tipo: 'Usuario'
      })),
      ...this.prestamos.map((prestamo) => ({
        titulo: `Prestamo #${prestamo.id_prestamo}`,
        descripcion: `Usuario ${prestamo.usuario_id} - Libro ${prestamo.libro_id} - ${prestamo.estado}`,
        ruta: '/dashboard/prestamos',
        tipo: 'Prestamo'
      }))
    ];

    this.resultadosBusqueda =
      resultados
        .filter((resultado) =>
          resultado.titulo.toLowerCase().includes(busqueda) ||
          resultado.descripcion.toLowerCase().includes(busqueda) ||
          resultado.tipo.toLowerCase().includes(busqueda)
        )
        .slice(0, 6);
  }

  navegarResultado(resultado: ResultadoBusqueda): void {
    // Limpia el buscador y navega a la ruta seleccionada.
    this.textoBusquedaGeneral = '';
    this.resultadosBusqueda = [];
    this.buscadorActivo = false;
    this.router.navigateByUrl(resultado.ruta);
  }

  buscarConEnter(): void {
    // Con Enter se abre el primer resultado disponible.
    const primerResultado = this.resultadosBusqueda[0];

    if (primerResultado) {
      this.navegarResultado(primerResultado);
    }
  }

  alternarNotificaciones(): void {
    // Muestra u oculta el panel flotante de notificaciones.
    this.panelNotificacionesAbierto =
      !this.panelNotificacionesAbierto;
  }

  abrirNotificacion(notificacion: NotificacionSistema): void {
    // Al abrir una alerta, oculta panel/banner y navega al modulo relacionado.
    this.panelNotificacionesAbierto = false;
    this.bannerVisible = false;
    this.router.navigateByUrl(notificacion.ruta);
  }

  cerrarBanner(): void {
    // Oculta solo el banner superior, no elimina las notificaciones.
    this.bannerVisible = false;
  }

  abrirModalCerrarSesion(): void {
    // Solicita confirmacion antes de borrar la sesion local.
    this.modalCerrarSesionAbierto = true;
    this.panelNotificacionesAbierto = false;
    this.buscadorActivo = false;
  }

  cancelarCerrarSesion(): void {
    this.modalCerrarSesionAbierto = false;
  }

  confirmarCerrarSesion(): void {
    // Confirma la accion y reutiliza la funcion central de cierre.
    this.modalCerrarSesionAbierto = false;
    this.cerrarSesion();
  }

  alternarTema(): void {
    this.modoOscuro = this.themeService.alternarTema();
  }

  irAlDashboard(): void {
    this.menuMovilAbierto = false;

    this.router.navigateByUrl('/dashboard/inicio');
  }

  obtenerNombreCompleto(): string {
    // Construye el nombre mostrado en el perfil del dashboard.
    const nombre =
      this.usuario?.nombre?.trim() ?? '';

    const apellido =
      this.usuario?.apellido?.trim() ?? '';

    return (
      `${nombre} ${apellido}`.trim() ||
      'Usuario'
    );
  }

  obtenerIniciales(): string {
    // Genera iniciales para el avatar visual del usuario.
    const nombre =
      this.usuario?.nombre?.trim() ?? '';

    const apellido =
      this.usuario?.apellido?.trim() ?? '';

    const inicialNombre =
      nombre.charAt(0).toUpperCase();

    const inicialApellido =
      apellido.charAt(0).toUpperCase();

    return (
      `${inicialNombre}${inicialApellido}` ||
      'US'
    );
  }

  cerrarSesion(): void {
    // Borra cualquier sesion local y vuelve al login.
    localStorage.removeItem('usuario');
    sessionStorage.removeItem('usuario');

    this.router.navigate(['/login']);
  }
}

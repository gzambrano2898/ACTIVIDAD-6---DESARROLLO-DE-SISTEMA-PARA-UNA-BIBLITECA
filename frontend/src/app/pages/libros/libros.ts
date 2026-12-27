import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { finalize, timeout } from 'rxjs';

import { Libro } from '../../interfaces/libro';
import { LibroService } from '../../services/libro';

interface NuevoLibro {
  // Modelo editable usado por el modal de crear/editar libro.
  ISBN: string;
  titulo: string;
  autor: string;
  editorial: string;
  categoria: string;
  anio: number | null;
  cantidad: number | null;
  disponible: number | null;
}

@Component({
  selector: 'app-libros',
  standalone: true,
  imports: [
    FormsModule
  ],
  templateUrl: './libros.html'
})
export class Libros implements OnInit {

  // Arreglos separados para conservar datos originales y resultados filtrados.
  libros: Libro[] = [];
  librosFiltrados: Libro[] = [];

  textoBusqueda = '';
  cargando = false;
  mensajeError = '';

  modalNuevoLibroAbierto = false;
  guardandoLibro = false;
  mensajeFormulario = '';
  libroEditando: Libro | null = null;

  nuevoLibro: NuevoLibro = this.crearFormularioVacio();

  constructor(
    private readonly libroService: LibroService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Carga el catalogo al abrir la pagina.
    this.cargarLibros();
  }

  crearFormularioVacio(): NuevoLibro {
    // Estado inicial del formulario de libro.
    return {
      ISBN: '',
      titulo: '',
      autor: '',
      editorial: '',
      categoria: '',
      anio: null,
      cantidad: null,
      disponible: null
    };
  }

  cargarLibros(): void {
    // Solicita todos los libros al microservicio y actualiza la tabla.
    this.cargando = true;
    this.mensajeError = '';

    this.libroService.obtenerTodos().subscribe({
      next: (libros: Libro[]) => {
        this.libros = libros;
        this.librosFiltrados = libros;
        this.cargando = false;
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error(
          'Error al obtener los libros:',
          error
        );

        this.mensajeError =
          'No se pudieron cargar los libros.';

        this.cargando = false;
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  abrirModalNuevoLibro(): void {
    // Prepara el modal para registrar un libro desde cero.
    this.nuevoLibro = this.crearFormularioVacio();
    this.libroEditando = null;
    this.mensajeFormulario = '';
    this.modalNuevoLibroAbierto = true;
  }

  cerrarModalNuevoLibro(): void {
    // Evita cerrar el modal mientras hay una peticion en curso.
    if (this.guardandoLibro) {
      return;
    }

    this.modalNuevoLibroAbierto = false;
    this.mensajeFormulario = '';
    this.libroEditando = null;
  }

  guardarLibro(): void {
    // Centraliza creacion y edicion del libro segun exista libroEditando.
    if (this.guardandoLibro) {
      return;
    }

    this.mensajeFormulario = '';

    const cantidad = Number(this.nuevoLibro.cantidad);
    const disponible = Number(this.nuevoLibro.disponible);
    const anio =
      this.nuevoLibro.anio === null ||
      this.nuevoLibro.anio === undefined
        ? null
        : Number(this.nuevoLibro.anio);

    if (
      !this.nuevoLibro.ISBN.trim() ||
      !this.nuevoLibro.titulo.trim() ||
      !this.nuevoLibro.autor.trim() ||
      !this.nuevoLibro.categoria.trim()
    ) {
      this.mensajeFormulario =
        'Completa todos los campos obligatorios.';
      return;
    }

    if (
      Number.isNaN(cantidad) ||
      cantidad < 1
    ) {
      this.mensajeFormulario =
        'La cantidad total debe ser mayor que cero.';
      return;
    }

    if (
      Number.isNaN(disponible) ||
      disponible < 0
    ) {
      this.mensajeFormulario =
        'La cantidad disponible no es valida.';
      return;
    }

    if (disponible > cantidad) {
      this.mensajeFormulario =
        'La cantidad disponible no puede ser mayor que la cantidad total.';
      return;
    }

    if (
      anio !== null &&
      (Number.isNaN(anio) || anio < 0)
    ) {
      this.mensajeFormulario =
        'El anio de publicacion no es valido.';
      return;
    }

    const libroARegistrar = {
      // Normaliza los textos antes de enviarlos al backend.
      ISBN: this.nuevoLibro.ISBN.trim(),
      titulo: this.nuevoLibro.titulo.trim(),
      autor: this.nuevoLibro.autor.trim(),
      editorial:
        this.nuevoLibro.editorial.trim() || null,
      categoria: this.nuevoLibro.categoria.trim(),
      anio,
      cantidad,
      disponible
    };

    this.guardandoLibro = true;

    const peticion =
      // Si hay libroEditando se actualiza; si no, se crea uno nuevo.
      this.libroEditando
        ? this.libroService.actualizar(
          this.libroEditando.id_libro,
          libroARegistrar
        )
        : this.libroService.crear(libroARegistrar);

    peticion
      .pipe(
        timeout(15000),
        finalize(() => {
          this.guardandoLibro = false;
        })
      )
      .subscribe({
        next: () => {
          this.modalNuevoLibroAbierto = false;
          this.libroEditando = null;
          this.nuevoLibro = this.crearFormularioVacio();
          this.changeDetectorRef.detectChanges();
          this.cargarLibrosActualizados();
        },

        error: (error) => {
          console.error(
            'Error al guardar el libro:',
            error
          );

          if (error?.name === 'TimeoutError') {
            this.mensajeFormulario =
              'El servidor tardo demasiado en responder. Verifica que el microservicio de libros este ejecutandose.';
            return;
          }

          if (error?.status === 0) {
            this.mensajeFormulario =
              'No se pudo conectar con el servidor. Verifica la URL del backend y la configuracion de CORS.';
            return;
          }

          this.mensajeFormulario =
            Array.isArray(error?.error?.message)
              ? error.error.message.join(', ')
              : error?.error?.message ??
                'No se pudo guardar el libro.';

          this.changeDetectorRef.detectChanges();
        }
      });
  }

  cargarLibrosActualizados(): void {
    // Recarga la tabla despues de crear, editar o eliminar.
    this.cargando = true;

    this.libroService
      .obtenerTodos(true)
      .subscribe({
        next: (libros) => {
          this.libros = libros;
          this.librosFiltrados = libros;
          this.textoBusqueda = '';
          this.cargando = false;
          this.changeDetectorRef.detectChanges();
        },
        error: (error) => {
          console.error(
            'Error al actualizar la lista:',
            error
          );

          this.mensajeError =
            'El libro fue registrado, pero no se pudo actualizar la lista.';

          this.cargando = false;
          this.changeDetectorRef.detectChanges();
        }
      });
  }

  buscarLibros(): void {
    // Filtra en memoria por campos visibles del catalogo.
    const busqueda = this.textoBusqueda
      .trim()
      .toLowerCase();

    if (!busqueda) {
      this.librosFiltrados = this.libros;
      return;
    }

    this.librosFiltrados = this.libros.filter(
      (libro) =>
        libro.titulo.toLowerCase().includes(busqueda) ||
        libro.autor.toLowerCase().includes(busqueda) ||
        libro.ISBN.toLowerCase().includes(busqueda) ||
        libro.categoria.toLowerCase().includes(busqueda) ||
        (libro.editorial ?? '')
          .toLowerCase()
          .includes(busqueda)
    );
  }

  editarLibro(libro: Libro): void {
    // Copia los datos del libro seleccionado al formulario del modal.
    this.libroEditando = libro;
    this.nuevoLibro = {
      ISBN: libro.ISBN,
      titulo: libro.titulo,
      autor: libro.autor,
      editorial: libro.editorial ?? '',
      categoria: libro.categoria,
      anio: libro.anio,
      cantidad: libro.cantidad,
      disponible: libro.disponible
    };
    this.mensajeFormulario = '';
    this.modalNuevoLibroAbierto = true;
    this.changeDetectorRef.detectChanges();
  }

  eliminarLibro(libro: Libro): void {
    // Confirma antes de borrar el registro.
    const confirmar = window.confirm(
      `Eliminar el libro "${libro.titulo}"?`
    );

    if (!confirmar) {
      return;
    }

    this.libroService
      .eliminar(libro.id_libro)
      .subscribe({
        next: () => {
          this.cargarLibrosActualizados();
        },
        error: (error) => {
          console.error(
            'Error al eliminar el libro:',
            error
          );

          this.mensajeError =
            'No se pudo eliminar el libro.';
          this.changeDetectorRef.detectChanges();
        }
      });
  }
}

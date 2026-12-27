import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import {
  Observable
} from 'rxjs';

import { Libro } from '../interfaces/libro';

// Servicio centralizado para consumir el microservicio de libros.
@Injectable({
  providedIn: 'root'
})
export class LibroService {

  // URL base del catalogo de libros.
  private readonly apiUrl =
    'http://127.0.0.1:3002/libros';

  constructor(
    private readonly http: HttpClient
  ) {}

  obtenerTodos(
    forzarRecarga: boolean = false
  ): Observable<Libro[]> {
    // Lista todos los libros; el parametro se conserva por compatibilidad.
    return this.http.get<Libro[]>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<Libro> {
    // Busca un libro especifico por su ID.
    return this.http.get<Libro>(
      `${this.apiUrl}/${id}`
    );
  }

  crear(libro: Omit<Libro, 'id_libro'>): Observable<Libro> {
    // Registra un libro nuevo en el catalogo.
    return this.http.post<Libro>(
      this.apiUrl,
      libro
    );
  }

  actualizar(
    id: number,
    libro: Partial<Omit<Libro, 'id_libro'>>
  ): Observable<Libro> {

    // Actualiza parcialmente los campos del libro seleccionado.
    return this.http.patch<Libro>(
      `${this.apiUrl}/${id}`,
      libro
    );
  }

  eliminar(id: number): Observable<void> {
    // Elimina un libro por ID.
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  limpiarCache(): void {
    // Metodo conservado por compatibilidad con componentes existentes.
  }
}

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

// Prestamo recibido desde el microservicio de prestamos.
export interface Prestamo {
  id_prestamo: number;
  usuario_id: number;
  libro_id: number;
  fecha_prestamo: string;
  fecha_devolucion: string;
  estado: string;
}

// Datos necesarios para registrar un prestamo desde el formulario.
export interface CrearPrestamo {
  usuario_id: number;
  libro_id: number;
  fecha_prestamo: string;
  fecha_devolucion: string;
  estado: string;
}

// Servicio para consultar, crear, actualizar estado y eliminar prestamos.
@Injectable({
  providedIn: 'root',
})
export class PrestamoService {

  // URL base del microservicio de prestamos.
  private readonly apiUrl =
    'http://127.0.0.1:3003/prestamos';

  constructor(private readonly http: HttpClient) {}

  obtenerTodos(): Observable<Prestamo[]> {
    // Obtiene todos los prestamos registrados.
    return this.http.get<Prestamo[]>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<Prestamo> {
    // Consulta un prestamo concreto por ID.
    return this.http.get<Prestamo>(
      `${this.apiUrl}/${id}`,
    );
  }

  crear(
    prestamo: CrearPrestamo,
  ): Observable<Prestamo> {
    // Envia al backend los datos del nuevo prestamo.
    return this.http.post<Prestamo>(
      this.apiUrl,
      prestamo,
    );
  }

  actualizarEstado(
    id: number,
    estado: string,
  ): Observable<Prestamo> {
    // Cambia solo el estado del prestamo.
    return this.http.patch<Prestamo>(
      `${this.apiUrl}/${id}`,
      { estado },
    );
  }

  eliminar(id: number): Observable<void> {
    // Elimina el registro de prestamo indicado.
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
    );
  }
}

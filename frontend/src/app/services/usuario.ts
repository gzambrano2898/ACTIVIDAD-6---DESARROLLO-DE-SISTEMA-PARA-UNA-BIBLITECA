import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Datos que el frontend envia para registrar un usuario nuevo.
export interface CrearUsuario {
  id_usuario_cedula: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  password: string;
}

// Datos publicos que devuelve el backend; no incluye password.
export interface Usuario {
  id_usuario_cedula: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  fechaRegistro: string;
}

// Credenciales enviadas al endpoint de inicio de sesion.
export interface LoginUsuario {
  correo: string;
  password: string;
}

// Estructura esperada despues de iniciar sesion correctamente.
export interface RespuestaLogin {
  mensaje: string;
  usuario: Usuario;
}

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {

  // URL base del microservicio de usuarios.
  private readonly apiUrl = 'http://127.0.0.1:3000/usuarios';

  constructor(
    private readonly http: HttpClient
  ) {}

  registrarUsuario(usuario: CrearUsuario): Observable<Usuario> {
    // Envia el formulario de registro al backend.
    return this.http.post<Usuario>(
      this.apiUrl,
      usuario
    );
  }

  obtenerTodos(): Observable<Usuario[]> {
    // Obtiene el listado completo para tablas y selectores.
    return this.http.get<Usuario[]>(
      this.apiUrl
    );
  }

  obtenerPorId(id: number): Observable<Usuario> {
    // Consulta un usuario puntual usando su cedula como identificador.
    return this.http.get<Usuario>(
      `${this.apiUrl}/${id}`
    );
  }

  iniciarSesion(datos: LoginUsuario): Observable<RespuestaLogin> {
    // Valida credenciales contra el backend de usuarios.
    return this.http.post<RespuestaLogin>(
      `${this.apiUrl}/login`,
      datos
    );
  }
}

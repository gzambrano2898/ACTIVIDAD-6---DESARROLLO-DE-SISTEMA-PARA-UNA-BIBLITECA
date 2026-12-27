import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { UsuarioService } from '../../services/usuario';
import { ThemeService } from '../../services/theme';

// Pagina de inicio de sesion: valida credenciales y guarda el usuario en storage.
@Component({
  selector: 'app-login',
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './login.html',
})
export class Login {

  // Campos enlazados al formulario con ngModel.
  correo = '';
  password = '';

  // Estados visuales del formulario.
  mostrarContrasena = false;
  recordarSesion = false;

  enviandoFormulario = false;
  mensajeError = '';
  modoOscuro = false;

  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly router: Router,
    private readonly themeService: ThemeService
  ) {
    // Sincroniza el icono del boton con el tema global actual.
    this.modoOscuro = this.themeService.modoOscuroActivo();
  }

  iniciarSesion(): void {
    // Limpia errores previos antes de validar el formulario.
    this.mensajeError = '';

    const correo = this.correo.trim().toLowerCase();
    const password = this.password;

    if (!correo || !password) {
      this.mensajeError =
        'Debe ingresar el correo y la contraseña.';
      return;
    }

    if (!this.validarCorreo(correo)) {
      this.mensajeError =
        'Ingrese un correo electrónico válido.';
      return;
    }

    this.enviandoFormulario = true;

    // Llama al backend de usuarios para autenticar las credenciales.
    this.usuarioService.iniciarSesion({
      correo,
      password
    }).subscribe({
      next: (respuesta) => {
        console.log('Inicio de sesión correcto:', respuesta);

        this.enviandoFormulario = false;

        // Permite recordar la sesion en localStorage o solo en sessionStorage.
        const almacenamiento = this.recordarSesion
          ? localStorage
          : sessionStorage;

        almacenamiento.setItem(
          'usuario',
          JSON.stringify(respuesta.usuario)
        );

        this.router.navigate(['/dashboard']);
      },

      error: (error) => {
        console.error('Error al iniciar sesión:', error);

        this.enviandoFormulario = false;

        // status 0 indica que el navegador no pudo conectar con el backend.
        if (error.status === 0) {
          this.mensajeError =
            'No se pudo establecer conexión con el servidor.';
          return;
        }

        if (error.status === 401) {
          this.mensajeError =
            error.error?.message ||
            'Correo o contraseña incorrectos.';
          return;
        }

        if (error.status === 404) {
          this.mensajeError =
            'No existe un usuario registrado con ese correo.';
          return;
        }

        this.mensajeError =
          error.error?.message ||
          'Ocurrió un error al iniciar sesión.';
      }
    });
  }

  validarCorreo(correo: string): boolean {
    // Validacion simple para evitar enviar correos claramente invalidos.
    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return expresionCorreo.test(correo);
  }

  verContrasena(): void {
    // Cambia el input entre tipo password y text.
    this.mostrarContrasena = !this.mostrarContrasena;
  }

  alternarTema(): void {
    // Cambia el tema global y actualiza el estado local del boton.
    this.modoOscuro = this.themeService.alternarTema();
  }
}

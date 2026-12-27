import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { CrearUsuario, UsuarioService } from '../../services/usuario';
import { ThemeService } from '../../services/theme';

// Estructura local del formulario; incluye confirmacion de password solo para validar en frontend.
interface UsuarioRegistro {
  id_usuario_cedula: string;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  password: string;
  confirmarPassword: string;
}

@Component({
  selector: 'app-registro',
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './registro.html'
})
export class Registro {

  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly router: Router,
    private readonly themeService: ThemeService
  ) {
    // Lee el tema actual para mostrar el icono correcto.
    this.modoOscuro = this.themeService.modoOscuroActivo();
  }

  // Modelo enlazado al formulario de registro.
  usuario: UsuarioRegistro = {
    id_usuario_cedula: '',
    nombre: '',
    apellido: '',
    correo: '',
    telefono: '',
    password: '',
    confirmarPassword: ''
  };

  aceptarTerminos = false;
  enviandoFormulario = false;
  modoOscuro = false;

  mensajeError = '';
  mensajeExito = '';

  registrarUsuario(): void {
    // Reinicia mensajes para no mostrar errores de intentos anteriores.
    this.mensajeError = '';
    this.mensajeExito = '';

    if (!this.validarFormulario()) {
      return;
    }

    this.enviandoFormulario = true;

    const nuevoUsuario: CrearUsuario = {
      id_usuario_cedula: Number(this.usuario.id_usuario_cedula),
      nombre: this.usuario.nombre.trim(),
      apellido: this.usuario.apellido.trim(),
      correo: this.usuario.correo.trim().toLowerCase(),
      telefono: this.usuario.telefono.trim(),
      password: this.usuario.password
    };

    console.log('Usuario preparado para el backend:', nuevoUsuario);



    // Envia el usuario validado al microservicio de usuarios.
    this.usuarioService.registrarUsuario(nuevoUsuario).subscribe({
      next: (respuesta) => {
        console.log('Usuario registrado:', respuesta);

        this.mensajeExito = 'El usuario fue registrado correctamente.';
        this.enviandoFormulario = false;
        this.limpiarFormulario();

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },

      error: (error) => {
        console.error('Error al registrar usuario:', error);

        this.enviandoFormulario = false;

        // Error 0 suele indicar backend apagado, URL incorrecta o bloqueo CORS.
        if (error.status === 0) {
          this.mensajeError =
            'No se pudo establecer conexión con el servidor.';
          return;
        }

        if (error.status === 400) {
          const mensajeBackend = error.error?.message;

          this.mensajeError = Array.isArray(mensajeBackend)
            ? mensajeBackend.join('. ')
            : mensajeBackend || 'Los datos ingresados no son válidos.';

          return;
        }

        if (error.status === 500) {
          this.mensajeError =
            'No se pudo registrar. La cédula o el correo podrían estar registrados.';
          return;
        }

        this.mensajeError =
          error.error?.message ||
          'Ocurrió un error al registrar el usuario.';
      }
    });
  }

  validarFormulario(): boolean {
    // Extrae y normaliza valores antes de aplicar validaciones de cliente.
    const cedula = this.usuario.id_usuario_cedula.trim();
    const nombre = this.usuario.nombre.trim();
    const apellido = this.usuario.apellido.trim();
    const correo = this.usuario.correo.trim();
    const telefono = this.usuario.telefono.trim();
    const password = this.usuario.password.trim();
    const confirmarPassword = this.usuario.confirmarPassword.trim();

    if (
      !cedula ||
      !nombre ||
      !apellido ||
      !correo ||
      !telefono ||
      !password ||
      !confirmarPassword
    ) {
      this.mensajeError =
        'Debe completar todos los campos obligatorios.';
      return false;
    }

    if (!/^\d{10}$/.test(cedula)) {
      this.mensajeError =
        'La cédula debe contener exactamente 10 números.';
      return false;
    }

    if (nombre.length < 2) {
      this.mensajeError =
        'El nombre debe contener al menos 2 caracteres.';
      return false;
    }

    if (apellido.length < 2) {
      this.mensajeError =
        'El apellido debe contener al menos 2 caracteres.';
      return false;
    }

    if (!this.validarCorreo(correo)) {
      this.mensajeError =
        'Ingrese un correo electrónico válido.';
      return false;
    }

    if (!/^\d{7,15}$/.test(telefono)) {
      this.mensajeError =
        'El teléfono debe contener entre 7 y 15 números.';
      return false;
    }

    if (password.length < 6) {
      this.mensajeError =
        'La contraseña debe tener al menos 6 caracteres.';
      return false;
    }

    if (password.length > 50) {
      this.mensajeError =
        'La contraseña no puede superar los 50 caracteres.';
      return false;
    }

    if (password !== confirmarPassword) {
      this.mensajeError =
        'Las contraseñas no coinciden.';
      return false;
    }

    if (!this.aceptarTerminos) {
      this.mensajeError =
        'Debe aceptar los términos y condiciones para registrarse.';
      return false;
    }

    return true;
  }

  validarCorreo(correo: string): boolean {
    // Regex basica para validar formato general de correo.
    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return expresionCorreo.test(correo);
  }

  permitirSoloNumeros(evento: KeyboardEvent): void {
    // Bloquea teclas no numericas en campos como cedula y telefono.
    const tecla = evento.key;

    const teclasPermitidas = [
      'Backspace',
      'Delete',
      'ArrowLeft',
      'ArrowRight',
      'Tab'
    ];

    if (!/^\d$/.test(tecla) && !teclasPermitidas.includes(tecla)) {
      evento.preventDefault();
    }
  }

  limpiarFormulario(): void {
    // Restaura el formulario al estado inicial despues de registrar.
    this.usuario = {
      id_usuario_cedula: '',
      nombre: '',
      apellido: '',
      correo: '',
      telefono: '',
      password: '',
      confirmarPassword: ''
    };

    this.aceptarTerminos = false;
  }

  alternarTema(): void {
    // Alterna el tema global claro/oscuro.
    this.modoOscuro = this.themeService.alternarTema();
  }
}

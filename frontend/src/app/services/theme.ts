import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  // Clave donde se guarda la preferencia del usuario.
  private readonly storageKey = 'sgbu-tema';
  // Estado interno del tema actual.
  private oscuro = false;

  constructor(
    @Inject(DOCUMENT) private readonly document: Document
  ) {
    // Al crear el servicio se restaura la preferencia y se aplica al documento.
    this.oscuro = this.obtenerPreferenciaInicial();
    this.aplicarTema();
  }

  modoOscuroActivo(): boolean {
    // Permite que los componentes sincronicen su icono/estado visual.
    return this.oscuro;
  }

  alternarTema(): boolean {
    // Cambia el tema, lo persiste y devuelve el nuevo estado.
    this.oscuro = !this.oscuro;
    this.guardarPreferencia();
    this.aplicarTema();

    return this.oscuro;
  }

  private obtenerPreferenciaInicial(): boolean {
    try {
      // Primero respeta la preferencia guardada por el usuario.
      const temaGuardado = localStorage.getItem(this.storageKey);

      if (temaGuardado) {
        return temaGuardado === 'oscuro';
      }

      // Si no hay preferencia guardada, usa la configuracion del sistema.
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  }

  private guardarPreferencia(): void {
    try {
      // Persiste el tema para futuras visitas.
      localStorage.setItem(
        this.storageKey,
        this.oscuro ? 'oscuro' : 'claro'
      );
    } catch {
      // El tema sigue funcionando aunque el navegador bloquee localStorage.
    }
  }

  private aplicarTema(): void {
    // Agrega o quita la clase global que activa las reglas CSS oscuras.
    this.document.documentElement.classList.toggle(
      'dark',
      this.oscuro
    );
  }
}

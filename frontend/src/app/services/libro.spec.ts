import { TestBed } from '@angular/core/testing';

import { Libro } from './libro';

// Prueba generada para validar la creacion/inyeccion relacionada con libros.
describe('Libro', () => {
  let service: Libro;

  beforeEach(() => {
    // Inicializa el TestBed antes de inyectar la dependencia.
    TestBed.configureTestingModule({});
    service = TestBed.inject(Libro);
  });

  it('should be created', () => {
    // Verifica que el elemento inyectado sea valido.
    expect(service).toBeTruthy();
  });
});

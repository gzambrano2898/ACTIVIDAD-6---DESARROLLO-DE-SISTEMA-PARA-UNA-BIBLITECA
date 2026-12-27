import { TestBed } from '@angular/core/testing';

import { Prestamo } from './prestamo';

// Prueba generada para validar la creacion/inyeccion relacionada con prestamos.
describe('Prestamo', () => {
  let service: Prestamo;

  beforeEach(() => {
    // Configura el entorno de pruebas de Angular.
    TestBed.configureTestingModule({});
    service = TestBed.inject(Prestamo);
  });

  it('should be created', () => {
    // Comprueba que la dependencia inyectada exista.
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';

import { Usuario } from './usuario';

// Prueba generada para validar la creacion/inyeccion relacionada con usuario.
describe('Usuario', () => {
  let service: Usuario;

  beforeEach(() => {
    // Prepara el contenedor de dependencias de Angular para la prueba.
    TestBed.configureTestingModule({});
    service = TestBed.inject(Usuario);
  });

  it('should be created', () => {
    // Comprueba que la dependencia solicitada exista.
    expect(service).toBeTruthy();
  });
});

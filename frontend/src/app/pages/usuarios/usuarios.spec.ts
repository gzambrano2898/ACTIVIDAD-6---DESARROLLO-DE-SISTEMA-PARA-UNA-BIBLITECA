import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Usuarios } from './usuarios';

// Prueba basica de creacion de la pagina de gestion de usuarios.
describe('Usuarios', () => {
  let component: Usuarios;
  let fixture: ComponentFixture<Usuarios>;

  beforeEach(async () => {
    // Compila el componente standalone Usuarios.
    await TestBed.configureTestingModule({
      imports: [Usuarios],
    }).compileComponents();

    // Crea la instancia que se valida en la prueba.
    fixture = TestBed.createComponent(Usuarios);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    // Verifica que el componente exista.
    expect(component).toBeTruthy();
  });
});

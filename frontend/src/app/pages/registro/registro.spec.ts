import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Registro } from './registro';

// Prueba basica de creacion de la pagina de registro.
describe('Registro', () => {
  let component: Registro;
  let fixture: ComponentFixture<Registro>;

  beforeEach(async () => {
    // Compila el componente standalone de registro.
    await TestBed.configureTestingModule({
      imports: [Registro],
    }).compileComponents();

    // Instancia el componente y espera estabilidad del template.
    fixture = TestBed.createComponent(Registro);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    // Comprueba que la pagina pueda crearse.
    expect(component).toBeTruthy();
  });
});

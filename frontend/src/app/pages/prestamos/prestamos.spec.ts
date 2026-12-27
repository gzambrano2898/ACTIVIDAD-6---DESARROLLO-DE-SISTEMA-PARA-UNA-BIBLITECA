import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Prestamos } from './prestamos';

// Prueba basica de creacion de la pagina de gestion de prestamos.
describe('Prestamos', () => {
  let component: Prestamos;
  let fixture: ComponentFixture<Prestamos>;

  beforeEach(async () => {
    // Compila el componente standalone Prestamos.
    await TestBed.configureTestingModule({
      imports: [Prestamos],
    }).compileComponents();

    // Instancia la pagina y espera estabilidad del template.
    fixture = TestBed.createComponent(Prestamos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    // Comprueba que el componente pueda crearse.
    expect(component).toBeTruthy();
  });
});

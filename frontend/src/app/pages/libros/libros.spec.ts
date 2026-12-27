import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Libros } from './libros';

// Prueba basica de creacion de la pagina de gestion de libros.
describe('Libros', () => {
  let component: Libros;
  let fixture: ComponentFixture<Libros>;

  beforeEach(async () => {
    // Compila el componente standalone Libros.
    await TestBed.configureTestingModule({
      imports: [Libros],
    }).compileComponents();

    // Instancia el componente y espera que Angular termine tareas pendientes.
    fixture = TestBed.createComponent(Libros);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    // Comprueba que la pagina se cree correctamente.
    expect(component).toBeTruthy();
  });
});

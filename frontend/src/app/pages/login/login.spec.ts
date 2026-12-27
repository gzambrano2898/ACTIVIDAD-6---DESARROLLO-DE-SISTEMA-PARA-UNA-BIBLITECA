import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Login } from './login';

// Prueba basica de creacion de la pagina de login.
describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;

  beforeEach(async () => {
    // Compila el componente standalone con sus imports declarados.
    await TestBed.configureTestingModule({
      imports: [Login],
    }).compileComponents();

    // Crea la instancia y espera a que Angular estabilice el template.
    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    // Verifica que el componente exista.
    expect(component).toBeTruthy();
  });
});

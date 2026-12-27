import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Dashboard } from './dashboard';

// Prueba basica de creacion del layout principal del dashboard.
describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    // Compila el componente standalone con router-outlet y navegacion.
    await TestBed.configureTestingModule({
      imports: [Dashboard],
    }).compileComponents();

    // Crea la instancia usada por las aserciones.
    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    // Verifica que el layout se pueda construir.
    expect(component).toBeTruthy();
  });
});

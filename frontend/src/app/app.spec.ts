import { TestBed } from '@angular/core/testing';
import { App } from './app';

// Pruebas unitarias basicas del componente raiz.
describe('App', () => {
  beforeEach(async () => {
    // Configura el TestBed con el componente standalone App.
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    // Verifica que Angular pueda crear una instancia del componente raiz.
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    // Renderiza el DOM para comprobar texto esperado en pantalla.
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Hello, frontend');
  });
});

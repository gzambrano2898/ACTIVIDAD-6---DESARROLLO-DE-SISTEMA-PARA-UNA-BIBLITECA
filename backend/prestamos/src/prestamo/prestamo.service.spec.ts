import { Test, TestingModule } from '@nestjs/testing';
import { PrestamoService } from './prestamo.service';

// Prueba basica para comprobar que el servicio de prestamos se registra.
describe('PrestamoService', () => {
  let service: PrestamoService;

  // Crea un modulo de pruebas con el proveedor del servicio.
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PrestamoService],
    }).compile();

    service = module.get<PrestamoService>(PrestamoService);
  });

  // Verifica que Nest puede instanciar el servicio.
  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

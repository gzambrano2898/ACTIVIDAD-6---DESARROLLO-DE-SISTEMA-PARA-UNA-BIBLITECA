import { Test, TestingModule } from '@nestjs/testing';
import { LibroService } from './libro.service';

// Prueba basica para comprobar que el servicio de libros se registra.
describe('LibroService', () => {
  let service: LibroService;

  // Crea un modulo de pruebas con el proveedor del servicio.
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LibroService],
    }).compile();

    service = module.get<LibroService>(LibroService);
  });

  // Verifica que Nest puede instanciar el servicio.
  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

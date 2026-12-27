import { Test, TestingModule } from '@nestjs/testing';
import { LibroController } from './libro.controller';

// Prueba basica para comprobar que el controlador de libros se registra.
describe('LibroController', () => {
  let controller: LibroController;

  // Crea un modulo de pruebas aislado para el controlador.
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LibroController],
    }).compile();

    controller = module.get<LibroController>(LibroController);
  });

  // Verifica que Nest puede instanciar el controlador.
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

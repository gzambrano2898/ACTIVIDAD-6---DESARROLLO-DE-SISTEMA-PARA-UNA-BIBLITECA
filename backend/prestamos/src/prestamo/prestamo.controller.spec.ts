import { Test, TestingModule } from '@nestjs/testing';
import { PrestamoController } from './prestamo.controller';

// Prueba basica para comprobar que el controlador de prestamos se registra.
describe('PrestamoController', () => {
  let controller: PrestamoController;

  // Crea un modulo de pruebas aislado para el controlador.
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PrestamoController],
    }).compile();

    controller = module.get<PrestamoController>(PrestamoController);
  });

  // Verifica que Nest puede instanciar el controlador.
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

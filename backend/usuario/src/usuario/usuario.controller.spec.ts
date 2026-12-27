import { Test, TestingModule } from '@nestjs/testing';
import { UsuarioController } from './usuario.controller';

// Prueba basica para confirmar que el controlador de usuarios se registra.
describe('UsuarioController', () => {
  let controller: UsuarioController;

  // Construye un modulo de pruebas aislado para el controlador.
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsuarioController],
    }).compile();

    controller = module.get<UsuarioController>(UsuarioController);
  });

  // Comprueba que Nest puede instanciar el controlador.
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

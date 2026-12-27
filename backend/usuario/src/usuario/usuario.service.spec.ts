import { Test, TestingModule } from '@nestjs/testing';
import { UsuarioService } from './usuario.service';

// Prueba basica para confirmar que el servicio de usuarios se registra.
describe('UsuarioService', () => {
  let service: UsuarioService;

  // Construye un modulo de pruebas con el proveedor del servicio.
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsuarioService],
    }).compile();

    service = module.get<UsuarioService>(UsuarioService);
  });

  // Comprueba que Nest puede instanciar el servicio.
  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

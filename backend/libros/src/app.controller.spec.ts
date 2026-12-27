// Importa las clases necesarias para crear un módulo de pruebas en NestJS.
import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Define un grupo de pruebas para el controlador AppController.
describe('AppController', () => {

  // Variable que almacenará la instancia del controlador durante las pruebas.
  let appController: AppController;

  // Se ejecuta antes de cada prueba para crear un entorno limpio.
  beforeEach(async () => {

    // Crea un módulo de pruebas que contiene el controlador y sus dependencias.
    const app: TestingModule = await Test.createTestingModule({

      controllers: [AppController],
      providers: [AppService],

    }).compile();

    // Obtiene una instancia del controlador desde el módulo de pruebas.
    appController = app.get<AppController>(AppController);

  });

  // Agrupa las pruebas relacionadas con la ruta principal (root).
  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');

    });

  });

});

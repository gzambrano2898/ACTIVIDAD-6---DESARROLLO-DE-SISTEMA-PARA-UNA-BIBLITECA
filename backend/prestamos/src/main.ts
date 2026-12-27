import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

// Configura y levanta el microservicio encargado de los prestamos.
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilita CORS para permitir llamadas desde el frontend Angular.
  app.enableCors({
    origin: [
      'http://localhost:4200',
      'http://127.0.0.1:4200',
    ],
  });

  // Valida automaticamente los DTO y rechaza propiedades no permitidas.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Define de forma explicita los origenes, metodos y headers permitidos.
  app.enableCors({
    //se ubica la ruta a la cual se va a conectar, link donde se ejecuta el frontend
    origin: [
      'http://localhost:4200',
      'http://127.0.0.1:4200',
    ],
    //se establecen los metodos HTTP, en los cuales se hacen las peticiones
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    //
    allowedHeaders: ['Content-Type', 'Authorization'],
  })

  // El puerto 3003 corresponde al endpoint de prestamos usado por el frontend.
  await app.listen(3003);

  console.log(
    'Microservicio de préstamos ejecutándose en http://localhost:3003',
  );
}

// Ejecuta el arranque del microservicio.
bootstrap();

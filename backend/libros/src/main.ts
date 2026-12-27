import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

// Configura y levanta el microservicio encargado del catalogo de libros.
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Valida automaticamente los DTO recibidos en las peticiones.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  )

  // Permite que el frontend Angular realice peticiones HTTP a este servicio.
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

  // El puerto 3002 corresponde al endpoint de libros usado por el frontend.
  await app.listen(3002);
  console.log('Microservicio de libros ejecutándose en http://localhost:3002',)
}
// Ejecuta el arranque del microservicio.
bootstrap();

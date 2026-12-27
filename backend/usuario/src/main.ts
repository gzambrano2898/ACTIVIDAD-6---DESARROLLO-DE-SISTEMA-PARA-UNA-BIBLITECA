import { ValidationPipe } from '@nestjs/common';//realiza la validacion de los datos que el usuario envía utilizando los DTO
import { NestFactory } from '@nestjs/core';//crea la aplicacion de NestJS
import { AppModule } from './app.module';//donde se registran todos los modulos, controladores y servicios

//esta es la funciona principal que se llama bootstrap la cual es asincrónica
// Configura y levanta el microservicio encargado de usuarios.
async function bootstrap() {
  //por medio del metodo create, se crea la aplicacion inicial
  const app = await NestFactory.create(AppModule);

  //ctiva una validación automática para todas las peticiones del proyecto.
  // Aplica validacion global a los datos recibidos en los controladores.
  app.useGlobalPipes(
    new ValidationPipe({
      //Elimina cualquier propiedad que no exista en el DTO.
      whitelist: true,
      //Convierte automáticamente los datos al tipo definido en el DTO.7
      transform: true,
    }),
  );
//se habiltan los cors con la funcion enableCors
  // Permite que el frontend Angular consuma este microservicio desde el navegador.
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
// levanta el servidor y comienza a escuchar peticiones en el puerto 3000
  // El puerto 3000 corresponde al endpoint de usuarios usado por el frontend.
  await app.listen(3000);
//Imprime un mensaje para confirmar que el servidor se inició correctamente.
  console.log('Servidor ejecutándose en http://localhost:3000');
}
//se ejecuta la aplicacion del servidor por medio de la funcion bootstrap
bootstrap();

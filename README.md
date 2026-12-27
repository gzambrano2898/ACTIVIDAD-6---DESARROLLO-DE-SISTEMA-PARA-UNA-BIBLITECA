<div align="center">

## BIBLIOTECA · SGBU

### Gestión bibliotecaria construida con microservicios

<p>
  <img src="https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular 21">
  <img src="https://img.shields.io/badge/NestJS-11-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS 11">
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
</p>

<p>
  Aplicación web para administrar usuarios, catálogo y préstamos desde una interfaz Angular conectada a servicios NestJS independientes.
</p>

</div>

> **Arquitectura:** Angular · REST API · NestJS · PostgreSQL

| Módulo | Puerto | Función |
| :-- | :--: | :-- |
| Frontend | `4200` | Interfaz de usuario y dashboard |
| Usuarios | `3000` | Registro, acceso y consultas |
| Libros | `3002` | Catálogo y disponibilidad |
| Préstamos | `3003` | Control e historial de préstamos |

### Navegación rápida

`Descripción` · `Arquitectura` · `Microservicios` · `Instalación` · `Ejecución` · `API` · `Flujo de préstamo`

---

Sistema web para la administracion de una biblioteca, desarrollado como una arquitectura separada entre frontend y backend. El frontend esta construido con Angular y el backend esta dividido en tres microservicios NestJS independientes: usuarios, libros y prestamos.

## Descripcion General

Este proyecto permite gestionar las operaciones principales de una biblioteca:

- Registro e inicio de sesion de usuarios.
- Administracion del catalogo de libros.
- Registro y control de prestamos.
- Consulta de usuarios, libros y prestamos desde un dashboard.
- Validaciones de datos desde frontend y backend.
- Comunicacion entre microservicios para validar usuarios y libros al registrar prestamos.

## Arquitectura

```mermaid
flowchart TB
  FE["Frontend Angular<br/>:4200"]
  US["Usuarios<br/>NestJS :3000"]
  LB["Libros<br/>NestJS :3002"]
  PR["Préstamos<br/>NestJS :3003"]
  FE -->|REST| US
  FE -->|REST| LB
  FE -->|REST| PR
  PR -->|valida usuario| US
  PR -->|verifica libro| LB
```

<details>
<summary><strong>Ver estructura de directorios</strong></summary>


```text
SISTEMA-DE-BIBLIOTECA---ACTIVIDAD-6---DAW
|
|-- frontend/                 Aplicacion Angular
|
|-- backend/
    |-- usuario/              Microservicio de usuarios
    |-- libros/               Microservicio de libros
    |-- prestamos/            Microservicio de prestamos
```

</details>

## Tecnologias

### Frontend

- Angular 21
- TypeScript
- Tailwind CSS
- RxJS
- Angular Router
- Angular Forms
- HttpClient

### Backend

- NestJS 11
- TypeScript
- TypeORM
- PostgreSQL
- class-validator
- bcrypt
- Axios / HttpModule en el microservicio de prestamos

## Microservicios

### Usuarios

Ruta del proyecto:

```bash
backend/usuario
```

Puerto:

```text
http://localhost:3000
```

Responsabilidades:

- Registrar usuarios.
- Validar duplicados por cedula y correo.
- Encriptar contrasenas con bcrypt.
- Iniciar sesion.
- Consultar usuarios.

Endpoints principales:

```text
POST   /usuarios
POST   /usuarios/login
GET    /usuarios
GET    /usuarios/:id
```

### Libros

Ruta del proyecto:

```bash
backend/libros
```

Puerto:

```text
http://localhost:3002
```

Responsabilidades:

- Registrar libros.
- Listar catalogo.
- Consultar libros por ID.
- Actualizar informacion de libros.
- Eliminar libros.
- Validar disponibilidad contra cantidad total.

Endpoints principales:

```text
POST    /libros
GET     /libros
GET     /libros/:id
PATCH   /libros/:id
DELETE  /libros/:id
```

### Prestamos

Ruta del proyecto:

```bash
backend/prestamos
```

Puerto:

```text
http://localhost:3003
```

Responsabilidades:

- Registrar prestamos.
- Validar que el usuario exista consultando el microservicio de usuarios.
- Validar que el libro exista consultando el microservicio de libros.
- Validar fechas de prestamo y devolucion.
- Consultar prestamos.
- Consultar prestamos por usuario.
- Actualizar estado del prestamo.
- Eliminar prestamos.

Endpoints principales:

```text
POST    /prestamos
GET     /prestamos
GET     /prestamos/:id
GET     /prestamos/usuario/:usuarioId
PATCH   /prestamos/:id
DELETE  /prestamos/:id
```

## Frontend

Ruta del proyecto:

```bash
frontend
```

Puerto por defecto:

```text
http://localhost:4200
```

Pantallas principales:

- Login
- Registro
- Dashboard
- Gestion de libros
- Gestion de usuarios
- Gestion de prestamos

El frontend consume los microservicios mediante las siguientes URLs:

```text
Usuarios:   http://127.0.0.1:3000/usuarios
Libros:     http://127.0.0.1:3002/libros
Prestamos:  http://127.0.0.1:3003/prestamos
```

## Requisitos Previos

Antes de ejecutar el sistema, se necesita tener instalado:

- Node.js
- npm
- PostgreSQL
- Angular CLI
- NestJS CLI

Instalacion recomendada de CLI:

```bash
npm install -g @angular/cli
npm install -g @nestjs/cli
```

## Base de Datos

El backend usa PostgreSQL y espera las siguientes bases de datos:

```text
MICROSERVICIO-USUARIO
MICROSERVICIO-BIBLIOTECA-LIBROS
MICROSERVICIO-BIBLIOTECA-PRESTAMOS
```

Configuración que deben definir los microservicios:

```text
Host: localhost
Puerto: 5432
Usuario: postgres
Password: [configurar localmente]
```

> Nota: para un entorno real se recomienda mover estas credenciales a variables de entorno.

## Instalacion

Despues de clonar el repositorio, instalar dependencias en cada proyecto.

### Frontend

```bash
cd frontend
npm install
```

### Backend - Usuarios

```bash
cd backend/usuario
npm install
```

### Backend - Libros

```bash
cd backend/libros
npm install
```

### Backend - Prestamos

```bash
cd backend/prestamos
npm install
```

## Ejecucion del Sistema

Para usar el sistema completo, se deben levantar los tres microservicios y el frontend.

### 1. Ejecutar microservicio de usuarios

```bash
cd backend/usuario
npm run start:dev
```

Disponible en:

```text
http://localhost:3000
```

### 2. Ejecutar microservicio de libros

```bash
cd backend/libros
npm run start:dev
```

Disponible en:

```text
http://localhost:3002
```

### 3. Ejecutar microservicio de prestamos

```bash
cd backend/prestamos
npm run start:dev
```

Disponible en:

```text
http://localhost:3003
```

### 4. Ejecutar frontend

```bash
cd frontend
npm start
```

Disponible en:

```text
http://localhost:4200
```

## Orden Recomendado de Arranque

```text
1. PostgreSQL
2. Microservicio de usuarios
3. Microservicio de libros
4. Microservicio de prestamos
5. Frontend Angular
```

El microservicio de prestamos depende de usuarios y libros para validar los datos antes de registrar un prestamo.

## Scripts Utiles

En cada microservicio NestJS:

```bash
npm run start
npm run start:dev
npm run build
npm run test
npm run lint
```

En el frontend Angular:

```bash
npm start
npm run build
npm test
```

## Flujo Principal

```text
1. El usuario se registra desde el frontend.
2. El sistema guarda la contrasena encriptada en el microservicio de usuarios.
3. El usuario inicia sesion.
4. Desde el dashboard se pueden administrar libros, usuarios y prestamos.
5. Para registrar un prestamo, el sistema valida:
   - Que el usuario exista.
   - Que el libro exista.
   - Que el libro tenga disponibilidad.
   - Que la fecha de devolucion no sea anterior a la fecha de prestamo.
6. El prestamo queda registrado con estado PRESTADO.
```

## Estados de Prestamo

Los estados aceptados por el sistema son:

```text
PENDIENTE
PRESTADO
DEVUELTO
ATRASADO
```

## Estructura General del Backend

Cada microservicio NestJS mantiene una estructura similar:

```text
src/
|-- main.ts                 Punto de entrada del microservicio
|-- app.module.ts           Modulo principal
|-- app.controller.ts       Controlador base
|-- app.service.ts          Servicio base
|-- modulo/
    |-- DTO/                Validaciones de entrada
    |-- Entities/           Entidades de base de datos
    |-- *.controller.ts     Rutas HTTP
    |-- *.service.ts        Logica de negocio
    |-- *.module.ts         Modulo funcional
```

## Observaciones Tecnicas

- El sistema esta separado por responsabilidades mediante microservicios.
- El frontend se comunica con cada backend por HTTP.
- Las validaciones principales se aplican tanto en Angular como en NestJS.
- Las contrasenas se almacenan encriptadas.
- La entidad de usuario oculta el campo `password` en consultas normales.
- El microservicio de prestamos usa `HttpModule` para consultar usuarios y libros.

## Autor

Proyecto academico desarrollado para la materia de Desarrollo de Aplicaciones Web.

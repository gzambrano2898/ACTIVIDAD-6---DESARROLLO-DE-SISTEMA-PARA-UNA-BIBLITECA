import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  MinLength
} from 'class-validator';

// DTO usado para validar la informacion recibida al registrar usuarios.
export class CreateUsuarioDto {

  // Cedula usada como identificador principal.
  @IsNumber()
  @IsNotEmpty()
  id_usuario_cedula!: number;

  // Nombre del usuario.
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre!: string;

  // Apellido del usuario.
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  apellido!: string;

  // Correo usado para registro e inicio de sesion.
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(150)
  correo!: string;

  // Telefono de contacto.
  @IsString()
  @IsNotEmpty()
  @MaxLength(15)
  telefono!: string;

  // Contrasena recibida desde el frontend antes de ser encriptada.
  @IsString()
  @IsNotEmpty()
  @MinLength(6, {
    message: 'La contraseña debe tener al menos 6 caracteres'
  })
  @MaxLength(50)
  password!: string;

}

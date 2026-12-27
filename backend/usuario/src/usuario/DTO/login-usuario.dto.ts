import {IsEmail,IsNotEmpty,IsString,MinLength,MaxLength} from 'class-validator';

// DTO usado para validar las credenciales de inicio de sesion.
export class LoginUsuarioDto {

  // Correo registrado del usuario.
  @IsEmail()
  @IsNotEmpty()
  correo!: string;

  // Contrasena que se comparara con el hash almacenado.
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(50)
  password!: string;

}

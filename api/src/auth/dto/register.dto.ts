import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'maria@inkstudio.ar' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'SuperSecret123!', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(72) // bcrypt max
  password!: string;

  @ApiProperty({ example: 'María García' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  fullName!: string;

  @ApiProperty({ example: 'Ink & Soul Tattoo' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  studioName!: string;

  @ApiProperty({ example: 'ink-soul-tattoo' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  studioSlug!: string;
}

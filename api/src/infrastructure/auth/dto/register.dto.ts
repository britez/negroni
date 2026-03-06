import { IsEmail, IsString, Matches, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'maria@inkstudio.ar' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'SuperSecret123!', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(72) // bcrypt max
  @Matches(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
  @Matches(/[0-9]/, { message: 'Password must contain at least one number' })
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
  @Matches(/^[a-z0-9-]+$/, { message: 'Slug must only contain lowercase letters, numbers and hyphens' })
  studioSlug!: string;
}

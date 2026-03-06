import { IsEmail, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InviteArtistDto {
  @ApiProperty({ example: 'artist@inkstudio.ar' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 30, minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  @Max(100)
  commissionPct!: number;
}

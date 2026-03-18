import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsIn,
  IsInt,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TATTOO_STYLES, TattooStyle } from '@/domain/tattoo-works/tattoo-work.entity';

export class CreateTattooWorkDto {
  @ApiProperty({ example: 'Manga sleeve con dragón japonés' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ example: 'uuid-del-artista', required: false })
  @IsOptional()
  @IsUUID()
  artistId?: string;

  @ApiProperty({ example: 'Brazo completo', required: false })
  @IsOptional()
  @IsString()
  bodyArea?: string;

  @ApiProperty({ enum: TATTOO_STYLES, required: false })
  @IsOptional()
  @IsIn(TATTOO_STYLES)
  style?: TattooStyle;

  @ApiProperty({ example: 4, minimum: 1, maximum: 20, required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  estimatedSessions?: number;

  @ApiProperty({ example: 1500.0, minimum: 0, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedBudget?: number;

  @ApiProperty({ example: 'Cliente prefiere diseño oscuro', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

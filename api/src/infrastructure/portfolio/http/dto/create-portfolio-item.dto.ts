import { IsString, IsNotEmpty, IsOptional, IsArray, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePortfolioItemDto {
  @ApiProperty({ example: 'artist-uuid' })
  @IsString()
  @IsNotEmpty()
  artistId!: string;

  @ApiProperty({ example: 'https://cdn.example.com/tattoo.jpg' })
  @IsString()
  @IsNotEmpty()
  imageUrl!: string;

  @ApiProperty({ required: false, example: 'blackwork' })
  @IsOptional()
  @IsString()
  style?: string;

  @ApiProperty({ type: [String], required: false, example: ['sleeve', 'geometric'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

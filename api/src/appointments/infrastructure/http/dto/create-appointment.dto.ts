import { IsString, IsNotEmpty, IsDateString, IsInt, IsOptional, Min, IsNumber, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateAppointmentDto {
  @ApiProperty({ example: 'artist-uuid' })
  @IsString()
  @IsNotEmpty()
  artistId!: string;

  @ApiProperty({ example: 'client-uuid' })
  @IsString()
  @IsNotEmpty()
  clientId!: string;

  @ApiProperty({ example: '2025-06-01T14:00:00.000Z' })
  @IsDateString()
  scheduledAt!: string;

  @ApiProperty({ example: 120, description: 'Duration in minutes' })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  durationMin!: number;

  @ApiProperty({ required: false, example: 50.00 })
  @IsOptional()
  @IsNumber()
  depositAmount?: number;

  @ApiProperty({ required: false, example: 200.00 })
  @IsOptional()
  @IsNumber()
  totalAmount?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

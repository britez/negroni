import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsString,
  Matches,
  ValidateNested,
  IsInt,
  IsIn,
} from 'class-validator';

export class DayScheduleDto {
  @IsBoolean()
  enabled!: boolean;

  @IsString()
  @Matches(/^\d{2}:\d{2}$/, { message: 'openTime must match HH:mm format' })
  openTime!: string;

  @IsString()
  @Matches(/^\d{2}:\d{2}$/, { message: 'closeTime must match HH:mm format' })
  closeTime!: string;
}

export class WeekScheduleDto {
  @ValidateNested()
  @Type(() => DayScheduleDto)
  monday!: DayScheduleDto;

  @ValidateNested()
  @Type(() => DayScheduleDto)
  tuesday!: DayScheduleDto;

  @ValidateNested()
  @Type(() => DayScheduleDto)
  wednesday!: DayScheduleDto;

  @ValidateNested()
  @Type(() => DayScheduleDto)
  thursday!: DayScheduleDto;

  @ValidateNested()
  @Type(() => DayScheduleDto)
  friday!: DayScheduleDto;

  @ValidateNested()
  @Type(() => DayScheduleDto)
  saturday!: DayScheduleDto;

  @ValidateNested()
  @Type(() => DayScheduleDto)
  sunday!: DayScheduleDto;
}

export class UpsertAvailabilityDto {
  @ValidateNested()
  @Type(() => WeekScheduleDto)
  schedule!: WeekScheduleDto;

  @IsInt()
  @IsIn([15, 30, 60, 90, 120], {
    message: 'defaultBlockMin must be one of: 15, 30, 60, 90, 120',
  })
  defaultBlockMin!: number;
}

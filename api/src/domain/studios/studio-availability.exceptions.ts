import { ForbiddenException, BadRequestException } from '@nestjs/common';

export class StudioAvailabilityForbiddenException extends ForbiddenException {
  constructor() {
    super({
      code: 'STUDIO_AVAILABILITY_NOT_FOUNDER',
      message: 'Solo el founder puede modificar la disponibilidad del estudio',
    });
  }
}

export class StudioAvailabilityInvalidScheduleException extends BadRequestException {
  constructor(day: string) {
    super({
      code: 'STUDIO_AVAILABILITY_INVALID_SCHEDULE',
      message: `El horario de cierre debe ser posterior al de apertura en el día ${day}`,
    });
  }
}

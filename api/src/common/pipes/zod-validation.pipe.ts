import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { ZodSchema } from 'zod';

/**
 * Generic Zod validation pipe.
 * Use as an alternative to class-validator when Zod schemas are preferred.
 *
 * @example
 * @Body(new ZodValidationPipe(CreateStudioSchema))
 * body: CreateStudioDto
 */
@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) {}

  transform(value: unknown): unknown {
    const result = this.schema.safeParse(value);

    if (!result.success) {
      const formatted = result.error.issues.map(
        (issue) => `${issue.path.join('.')}: ${issue.message}`,
      );
      throw new BadRequestException({
        statusCode: 400,
        error: 'VALIDATION_ERROR',
        message: formatted,
      });
    }

    return result.data;
  }
}

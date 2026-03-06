import { Module } from '@nestjs/common';

/**
 * DomainModule — layer: domain
 *
 * The domain layer is pure TypeScript: entities, repository port interfaces,
 * domain exceptions, and value objects. No NestJS providers live here.
 *
 * This module is an explicit architectural boundary in the AppModule imports
 * list. Nothing provides or exports here — that is intentional.
 */
@Module({})
export class DomainModule {}

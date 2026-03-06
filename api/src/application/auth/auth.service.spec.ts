import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '@/application/auth/auth.service';
import { CreateUserUseCase } from '@/application/users/use-cases/create-user.use-case';
import { FindUserByEmailUseCase } from '@/application/users/use-cases/find-user-by-email.use-case';
import { FindUserByIdUseCase } from '@/application/users/use-cases/find-user-by-id.use-case';
import { ValidatePasswordUseCase } from '@/application/users/use-cases/validate-password.use-case';
import { CreateStudioUseCase } from '@/application/studios/use-cases/create-studio.use-case';
import { FindStudiosForUserUseCase } from '@/application/studios/use-cases/find-studios-for-user.use-case';
import { STUDIO_MEMBERSHIP_REPOSITORY } from '@/domain/studios/studio.repository.port';
import { StudioSlugAlreadyExistsException } from '@/domain/studios/studio.exceptions';
import { User } from '@/domain/users/user.entity';
import { Studio } from '@/domain/studios/studio.entity';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const NOW = new Date('2025-01-01T00:00:00Z');

const mockUser = new User(
  'user-uuid-1',
  'founder@ink.ar',
  '$2b$10$hashedpassword',
  'Founder Name',
  NOW,
  NOW,
);

const mockStudio = new Studio(
  'studio-uuid-1',
  'Ink Soul Tattoo',
  'ink-soul-tattoo',
  mockUser.id,
  'free',
  undefined,
  undefined,
  NOW,
  NOW,
);

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildModule(overrides: {
  createUserExec?: jest.Mock;
  findByEmailExec?: jest.Mock;
  createStudioExec?: jest.Mock;
}): Promise<TestingModule> {
  const createUserExec =
    overrides.createUserExec ?? jest.fn().mockResolvedValue(mockUser);
  const findByEmailExec =
    overrides.findByEmailExec ?? jest.fn().mockResolvedValue(null);
  const createStudioExec =
    overrides.createStudioExec ?? jest.fn().mockResolvedValue(mockStudio);

  return Test.createTestingModule({
    providers: [
      AuthService,
      { provide: CreateUserUseCase, useValue: { execute: createUserExec } },
      { provide: FindUserByEmailUseCase, useValue: { execute: findByEmailExec } },
      { provide: FindUserByIdUseCase, useValue: { execute: jest.fn() } },
      { provide: ValidatePasswordUseCase, useValue: { execute: jest.fn() } },
      { provide: CreateStudioUseCase, useValue: { execute: createStudioExec } },
      { provide: FindStudiosForUserUseCase, useValue: { execute: jest.fn() } },
      {
        provide: STUDIO_MEMBERSHIP_REPOSITORY,
        useValue: { findByUserAndStudio: jest.fn() },
      },
      {
        provide: JwtService,
        useValue: {
          sign: jest.fn().mockReturnValue('mock-jwt-token'),
        },
      },
      {
        provide: ConfigService,
        useValue: {
          get: jest.fn().mockReturnValue({
            secret: 'test-secret',
            refreshSecret: 'test-refresh-secret',
            expiresIn: '15m',
            refreshExpiresIn: '7d',
          }),
        },
      },
    ],
  }).compile();
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('AuthService.register()', () => {
  it('TC-1: happy path — creates user and studio, returns tokens without password', async () => {
    const module = await buildModule({});
    const service = module.get<AuthService>(AuthService);

    const result = await service.register(
      'founder@ink.ar',
      'SuperSecret1!',
      'Founder Name',
      'Ink Soul Tattoo',
      'ink-soul-tattoo',
    );

    expect(result.accessToken).toBe('mock-jwt-token');
    expect(result.user).not.toHaveProperty('password');
    expect(result.user.id).toBe(mockUser.id);
  });

  it('TC-2: email duplicado — lanza ConflictException', async () => {
    const module = await buildModule({
      findByEmailExec: jest.fn().mockResolvedValue(mockUser),
    });
    const service = module.get<AuthService>(AuthService);

    await expect(
      service.register(
        'founder@ink.ar',
        'SuperSecret1!',
        'Founder Name',
        'Ink Soul Tattoo',
        'ink-soul-tattoo',
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('TC-3: slug duplicado resuelto — reintenta con sufijo -2 y tiene éxito', async () => {
    const studioWithSuffix = new Studio(
      'studio-uuid-2',
      'Ink Soul Tattoo',
      'ink-soul-tattoo-2',
      mockUser.id,
      'free',
      undefined,
      undefined,
      NOW,
      NOW,
    );

    const createStudioExec = jest
      .fn()
      .mockRejectedValueOnce(new StudioSlugAlreadyExistsException('ink-soul-tattoo'))
      .mockResolvedValueOnce(studioWithSuffix);

    const module = await buildModule({ createStudioExec });
    const service = module.get<AuthService>(AuthService);

    const result = await service.register(
      'founder@ink.ar',
      'SuperSecret1!',
      'Founder Name',
      'Ink Soul Tattoo',
      'ink-soul-tattoo',
    );

    expect(createStudioExec).toHaveBeenCalledTimes(2);
    expect(createStudioExec).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ slug: 'ink-soul-tattoo-2' }),
    );
    expect(result.user.id).toBe(mockUser.id);
  });

  it('TC-4: slug irresolvible (5 fallos) — re-lanza StudioSlugAlreadyExistsException', async () => {
    const createStudioExec = jest
      .fn()
      .mockRejectedValue(new StudioSlugAlreadyExistsException('ink-soul-tattoo'));

    const module = await buildModule({ createStudioExec });
    const service = module.get<AuthService>(AuthService);

    await expect(
      service.register(
        'founder@ink.ar',
        'SuperSecret1!',
        'Founder Name',
        'Ink Soul Tattoo',
        'ink-soul-tattoo',
      ),
    ).rejects.toBeInstanceOf(StudioSlugAlreadyExistsException);

    // Debe haber intentado exactamente 5 veces antes de rendirse
    expect(createStudioExec).toHaveBeenCalledTimes(5);
  });
});

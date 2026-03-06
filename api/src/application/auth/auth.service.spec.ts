import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  RegisterFounderUseCase,
  RegisterFounderInput,
} from '@/application/auth/use-cases/register-founder.use-case';
import { USER_REPOSITORY } from '@/domain/users/user.repository.port';
import {
  STUDIO_REPOSITORY,
  STUDIO_MEMBERSHIP_REPOSITORY,
} from '@/domain/studios/studio.repository.port';
import { StudioSlugAlreadyExistsException } from '@/domain/studios/studio.exceptions';
import { UserAlreadyExistsException } from '@/domain/users/user.exceptions';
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

const INPUT: RegisterFounderInput = {
  email: 'founder@ink.ar',
  password: 'SuperSecret1!',
  fullName: 'Founder Name',
  studioName: 'Ink Soul Tattoo',
  studioSlug: 'ink-soul-tattoo',
};

// ─── Factory ──────────────────────────────────────────────────────────────────

function buildModule(overrides: {
  userFindByEmail?: jest.Mock;
  userSave?: jest.Mock;
  studioFindBySlug?: jest.Mock;
  studioSave?: jest.Mock;
}): Promise<TestingModule> {
  const {
    userFindByEmail = jest.fn().mockResolvedValue(null),
    userSave = jest.fn().mockResolvedValue(mockUser),
    studioFindBySlug = jest.fn().mockResolvedValue(null),
    studioSave = jest.fn().mockResolvedValue(mockStudio),
  } = overrides;

  return Test.createTestingModule({
    providers: [
      RegisterFounderUseCase,
      {
        provide: USER_REPOSITORY,
        useValue: { findByEmail: userFindByEmail, save: userSave },
      },
      {
        provide: STUDIO_REPOSITORY,
        useValue: { findBySlug: studioFindBySlug, save: studioSave },
      },
      {
        provide: STUDIO_MEMBERSHIP_REPOSITORY,
        useValue: { save: jest.fn().mockResolvedValue({}) },
      },
      {
        provide: JwtService,
        useValue: { sign: jest.fn().mockReturnValue('mock-jwt-token') },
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

describe('RegisterFounderUseCase.execute()', () => {
  it('TC-1: happy path — crea usuario y estudio, devuelve tokens sin password', async () => {
    const module = await buildModule({});
    const useCase = module.get<RegisterFounderUseCase>(RegisterFounderUseCase);

    const result = await useCase.execute(INPUT);

    expect(result.accessToken).toBe('mock-jwt-token');
    expect(result.refreshToken).toBe('mock-jwt-token');
    expect(result.user).not.toHaveProperty('password');
    expect(result.user.id).toBe(mockUser.id);
  });

  it('TC-2: email duplicado — lanza UserAlreadyExistsException', async () => {
    const module = await buildModule({
      userFindByEmail: jest.fn().mockResolvedValue(mockUser),
    });
    const useCase = module.get<RegisterFounderUseCase>(RegisterFounderUseCase);

    await expect(useCase.execute(INPUT)).rejects.toBeInstanceOf(
      UserAlreadyExistsException,
    );
  });

  it('TC-3: slug duplicado resuelto — usa sufijo -2 en segundo intento', async () => {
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
    const studioFindBySlug = jest
      .fn()
      .mockResolvedValueOnce(mockStudio) // slug base → ocupado
      .mockResolvedValueOnce(null);       // slug-2 → libre
    const studioSave = jest.fn().mockResolvedValue(studioWithSuffix);

    const module = await buildModule({ studioFindBySlug, studioSave });
    const useCase = module.get<RegisterFounderUseCase>(RegisterFounderUseCase);

    const result = await useCase.execute(INPUT);

    expect(studioFindBySlug).toHaveBeenCalledTimes(2);
    expect(studioSave).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'ink-soul-tattoo-2' }),
    );
    expect(result.user.id).toBe(mockUser.id);
  });

  it('TC-4: slug irresolvible (5 colisiones) — lanza StudioSlugAlreadyExistsException', async () => {
    const studioFindBySlug = jest.fn().mockResolvedValue(mockStudio); // siempre ocupado

    const module = await buildModule({ studioFindBySlug });
    const useCase = module.get<RegisterFounderUseCase>(RegisterFounderUseCase);

    await expect(useCase.execute(INPUT)).rejects.toBeInstanceOf(
      StudioSlugAlreadyExistsException,
    );

    // 5 slugs verificados antes de rendirse
    expect(studioFindBySlug).toHaveBeenCalledTimes(5);
  });
});

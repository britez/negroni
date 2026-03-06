import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  RegisterFounderUseCase,
  RegisterFounderInput,
} from './register-founder.use-case';
import { USER_REPOSITORY } from '@/domain/users/user.repository.port';
import {
  STUDIO_REPOSITORY,
  STUDIO_MEMBERSHIP_REPOSITORY,
} from '@/domain/studios/studio.repository.port';
import { StudioSlugAlreadyExistsException } from '@/domain/studios/studio.exceptions';
import { UserAlreadyExistsException } from '@/domain/users/user.exceptions';
import { User } from '@/domain/users/user.entity';
import { Studio } from '@/domain/studios/studio.entity';
import { StudioRole } from '@/common/enums/studio-role.enum';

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

// ─── Factory ─────────────────────────────────────────────────────────────────

interface ModuleOverrides {
  userFindByEmail?: jest.Mock;
  userSave?: jest.Mock;
  studioFindBySlug?: jest.Mock;
  studioSave?: jest.Mock;
  membershipSave?: jest.Mock;
  jwtSign?: jest.Mock;
}

async function buildUseCase(overrides: ModuleOverrides = {}): Promise<{
  useCase: RegisterFounderUseCase;
  mocks: Required<ModuleOverrides>;
}> {
  const mocks: Required<ModuleOverrides> = {
    userFindByEmail: overrides.userFindByEmail ?? jest.fn().mockResolvedValue(null),
    userSave: overrides.userSave ?? jest.fn().mockResolvedValue(mockUser),
    studioFindBySlug: overrides.studioFindBySlug ?? jest.fn().mockResolvedValue(null),
    studioSave: overrides.studioSave ?? jest.fn().mockResolvedValue(mockStudio),
    membershipSave: overrides.membershipSave ?? jest.fn().mockResolvedValue({}),
    jwtSign: overrides.jwtSign ?? jest.fn().mockReturnValue('mock-jwt-token'),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      RegisterFounderUseCase,
      {
        provide: USER_REPOSITORY,
        useValue: { findByEmail: mocks.userFindByEmail, save: mocks.userSave },
      },
      {
        provide: STUDIO_REPOSITORY,
        useValue: { findBySlug: mocks.studioFindBySlug, save: mocks.studioSave },
      },
      {
        provide: STUDIO_MEMBERSHIP_REPOSITORY,
        useValue: { save: mocks.membershipSave },
      },
      {
        provide: JwtService,
        useValue: { sign: mocks.jwtSign },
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

  return { useCase: module.get(RegisterFounderUseCase), mocks };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('RegisterFounderUseCase', () => {
  describe('TC-1: happy path', () => {
    it('devuelve accessToken y refreshToken', async () => {
      const { useCase } = await buildUseCase();
      const result = await useCase.execute(INPUT);
      expect(result.accessToken).toBe('mock-jwt-token');
      expect(result.refreshToken).toBe('mock-jwt-token');
    });

    it('no incluye password en el user del resultado', async () => {
      const { useCase } = await buildUseCase();
      const result = await useCase.execute(INPUT);
      expect(result.user).not.toHaveProperty('password');
      expect(result.user.id).toBe(mockUser.id);
      expect(result.user.email).toBe(mockUser.email);
    });

    it('guarda el usuario con password hasheado, no el plaintext', async () => {
      const { useCase, mocks } = await buildUseCase();
      await useCase.execute(INPUT);

      const savedUser: User = mocks.userSave.mock.calls[0][0];
      expect(savedUser.password).not.toBe(INPUT.password);
      expect(savedUser.password).toMatch(/^\$2[ab]\$\d+\$/); // bcrypt format
    });

    it('guarda el estudio con el slug y name correctos', async () => {
      const { useCase, mocks } = await buildUseCase();
      await useCase.execute(INPUT);

      const savedStudio: Studio = mocks.studioSave.mock.calls[0][0];
      expect(savedStudio.slug).toBe('ink-soul-tattoo');
      expect(savedStudio.name).toBe('Ink Soul Tattoo');
      expect(savedStudio.plan).toBe('free');
    });

    it('guarda la membership con role FOUNDER y status active', async () => {
      const { useCase, mocks } = await buildUseCase();
      await useCase.execute(INPUT);

      const savedMembership = mocks.membershipSave.mock.calls[0][0];
      expect(savedMembership.role).toBe(StudioRole.FOUNDER);
      expect(savedMembership.status).toBe('active');
      expect(savedMembership.studioId).toBe(mockStudio.id);
      expect(savedMembership.userId).toBe(mockUser.id);
    });

    it('emite el JWT con payload correcto (sub, studioId, role FOUNDER)', async () => {
      const { useCase, mocks } = await buildUseCase();
      await useCase.execute(INPUT);

      // sign se llama 2 veces: accessToken + refreshToken
      expect(mocks.jwtSign).toHaveBeenCalledTimes(2);
      const [accessPayload] = mocks.jwtSign.mock.calls[0];
      expect(accessPayload).toMatchObject({
        sub: mockUser.id,
        studioId: mockStudio.id,
        role: StudioRole.FOUNDER,
      });
    });

    it('crea el usuario exactamente una vez aunque haya reintento de slug', async () => {
      const studioFindBySlug = jest
        .fn()
        .mockResolvedValueOnce(mockStudio) // primer slug ocupado
        .mockResolvedValueOnce(null);
      const { useCase, mocks } = await buildUseCase({ studioFindBySlug });
      await useCase.execute(INPUT);

      expect(mocks.userSave).toHaveBeenCalledTimes(1);
    });
  });

  describe('TC-2: email duplicado', () => {
    it('lanza UserAlreadyExistsException sin crear usuario ni estudio', async () => {
      const { useCase, mocks } = await buildUseCase({
        userFindByEmail: jest.fn().mockResolvedValue(mockUser),
      });

      await expect(useCase.execute(INPUT)).rejects.toBeInstanceOf(
        UserAlreadyExistsException,
      );
      expect(mocks.userSave).not.toHaveBeenCalled();
      expect(mocks.studioSave).not.toHaveBeenCalled();
    });
  });

  describe('TC-3: fallback de slug', () => {
    it('reintenta con sufijo -2 cuando el slug base está ocupado', async () => {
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
        .mockResolvedValueOnce(mockStudio) // base → ocupado
        .mockResolvedValueOnce(null);       // -2 → libre
      const studioSave = jest.fn().mockResolvedValue(studioWithSuffix);

      const { useCase, mocks } = await buildUseCase({ studioFindBySlug, studioSave });
      await useCase.execute(INPUT);

      expect(mocks.studioFindBySlug).toHaveBeenCalledTimes(2);
      expect(mocks.studioFindBySlug).toHaveBeenNthCalledWith(1, 'ink-soul-tattoo');
      expect(mocks.studioFindBySlug).toHaveBeenNthCalledWith(2, 'ink-soul-tattoo-2');
      const savedStudio: Studio = mocks.studioSave.mock.calls[0][0];
      expect(savedStudio.slug).toBe('ink-soul-tattoo-2');
    });

    it('prueba sufijos en orden correcto (-2, -3, -4, -5) antes de rendirse', async () => {
      const studioFindBySlug = jest.fn().mockResolvedValue(mockStudio); // siempre ocupado

      const { useCase, mocks } = await buildUseCase({ studioFindBySlug });
      await expect(useCase.execute(INPUT)).rejects.toBeInstanceOf(
        StudioSlugAlreadyExistsException,
      );

      expect(mocks.studioFindBySlug).toHaveBeenCalledTimes(5);
      expect(mocks.studioFindBySlug).toHaveBeenNthCalledWith(1, 'ink-soul-tattoo');
      expect(mocks.studioFindBySlug).toHaveBeenNthCalledWith(2, 'ink-soul-tattoo-2');
      expect(mocks.studioFindBySlug).toHaveBeenNthCalledWith(3, 'ink-soul-tattoo-3');
      expect(mocks.studioFindBySlug).toHaveBeenNthCalledWith(4, 'ink-soul-tattoo-4');
      expect(mocks.studioFindBySlug).toHaveBeenNthCalledWith(5, 'ink-soul-tattoo-5');
    });

    it('resuelve en el quinto intento (-5) sin error', async () => {
      const studioFinal = new Studio(
        'studio-uuid-5',
        'Ink Soul Tattoo',
        'ink-soul-tattoo-5',
        mockUser.id,
        'free',
        undefined,
        undefined,
        NOW,
        NOW,
      );
      const studioFindBySlug = jest
        .fn()
        .mockResolvedValueOnce(mockStudio) // -base ocupado
        .mockResolvedValueOnce(mockStudio) // -2 ocupado
        .mockResolvedValueOnce(mockStudio) // -3 ocupado
        .mockResolvedValueOnce(mockStudio) // -4 ocupado
        .mockResolvedValueOnce(null);       // -5 libre
      const studioSave = jest.fn().mockResolvedValue(studioFinal);

      const { useCase } = await buildUseCase({ studioFindBySlug, studioSave });
      const result = await useCase.execute(INPUT);

      expect(result.user.id).toBe(mockUser.id);
    });
  });

  describe('TC-4: slug irresolvible', () => {
    it('no guarda ningún estudio si los 5 slugs están ocupados', async () => {
      const studioFindBySlug = jest.fn().mockResolvedValue(mockStudio);

      const { useCase, mocks } = await buildUseCase({ studioFindBySlug });
      await expect(useCase.execute(INPUT)).rejects.toBeInstanceOf(
        StudioSlugAlreadyExistsException,
      );

      expect(mocks.studioSave).not.toHaveBeenCalled();
      expect(mocks.membershipSave).not.toHaveBeenCalled();
    });
  });
});

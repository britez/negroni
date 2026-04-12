import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { LoginUseCase, LoginInput } from './login.use-case';
import { USER_REPOSITORY } from '@/domain/users/user.repository.port';
import { STUDIO_MEMBERSHIP_REPOSITORY } from '@/domain/studios/studio.repository.port';
import { User } from '@/domain/users/user.entity';
import { Studio, StudioMembership } from '@/domain/studios/studio.entity';
import { StudioRole } from '@/common/enums/studio-role.enum';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const NOW = new Date('2025-01-01T00:00:00Z');
const HASHED = '$2b$10$hashedpasswordthatisenoughchars12';

const mockUser = new User('user-1', 'founder@ink.ar', HASHED, 'Founder Name', NOW, NOW);
const mockStudio = new Studio('studio-1', 'Ink Soul', 'ink-soul', mockUser.id, 'free', undefined, undefined, NOW, NOW);
const mockMembership = new StudioMembership(
  'mem-1',
  mockStudio.id,
  mockUser.id,
  StudioRole.FOUNDER,
  'active',
  undefined,
  undefined,
  NOW,
  NOW,
);

const INPUT: LoginInput = { email: 'founder@ink.ar', password: 'MyPass123!' };

// ─── Factory ─────────────────────────────────────────────────────────────────

interface ModuleOverrides {
  userFindByEmail?: jest.Mock;
  membershipFindActiveStudiosForUser?: jest.Mock;
  membershipFindByUserAndStudio?: jest.Mock;
  jwtSign?: jest.Mock;
}

async function buildUseCase(overrides: ModuleOverrides = {}): Promise<{
  useCase: LoginUseCase;
  mocks: Required<ModuleOverrides>;
}> {
  const mocks: Required<ModuleOverrides> = {
    userFindByEmail: overrides.userFindByEmail ?? jest.fn().mockResolvedValue(mockUser),
    membershipFindActiveStudiosForUser:
      overrides.membershipFindActiveStudiosForUser ??
      jest.fn().mockResolvedValue([mockStudio]),
    membershipFindByUserAndStudio:
      overrides.membershipFindByUserAndStudio ??
      jest.fn().mockResolvedValue(mockMembership),
    jwtSign: overrides.jwtSign ?? jest.fn().mockReturnValue('mock-jwt-token'),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      LoginUseCase,
      {
        provide: USER_REPOSITORY,
        useValue: { findByEmail: mocks.userFindByEmail },
      },
      {
        provide: STUDIO_MEMBERSHIP_REPOSITORY,
        useValue: {
          findActiveStudiosForUser: mocks.membershipFindActiveStudiosForUser,
          findByUserAndStudio: mocks.membershipFindByUserAndStudio,
        },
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

  return { useCase: module.get(LoginUseCase), mocks };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('LoginUseCase', () => {
  let compareSpy: jest.SpyInstance;

  beforeEach(() => {
    compareSpy = jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // ─── TC-1: happy path ──────────────────────────────────────────────────────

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

    it('emite el JWT con el payload correcto (sub, studioId, role)', async () => {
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

    it('llama a bcrypt.compare con la contraseña ingresada y el hash del usuario', async () => {
      const { useCase } = await buildUseCase();
      await useCase.execute(INPUT);

      expect(compareSpy).toHaveBeenCalledWith(INPUT.password, mockUser.password);
    });

    it('usa el primer estudio activo cuando el usuario pertenece a varios', async () => {
      const secondStudio = new Studio(
        'studio-2',
        'Other Studio',
        'other-studio',
        mockUser.id,
        'free',
        undefined,
        undefined,
        NOW,
        NOW,
      );
      const { useCase, mocks } = await buildUseCase({
        membershipFindActiveStudiosForUser: jest
          .fn()
          .mockResolvedValue([mockStudio, secondStudio]),
      });
      await useCase.execute(INPUT);

      expect(mocks.membershipFindByUserAndStudio).toHaveBeenCalledWith(mockUser.id, mockStudio.id);
    });
  });

  // ─── TC-2: credenciales inválidas ─────────────────────────────────────────

  describe('TC-2: credenciales inválidas', () => {
    it('lanza UnauthorizedException si el email no existe', async () => {
      const { useCase } = await buildUseCase({
        userFindByEmail: jest.fn().mockResolvedValue(null),
      });

      await expect(useCase.execute(INPUT)).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('usa el mismo mensaje genérico para email no encontrado (anti-enumeración)', async () => {
      const { useCase } = await buildUseCase({
        userFindByEmail: jest.fn().mockResolvedValue(null),
      });

      await expect(useCase.execute(INPUT)).rejects.toMatchObject({
        message: 'Invalid credentials',
      });
    });

    it('lanza UnauthorizedException si la contraseña es incorrecta', async () => {
      compareSpy.mockResolvedValue(false as never);
      const { useCase } = await buildUseCase();

      await expect(useCase.execute(INPUT)).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('usa el mismo mensaje genérico para contraseña incorrecta (anti-enumeración)', async () => {
      compareSpy.mockResolvedValue(false as never);
      const { useCase } = await buildUseCase();

      await expect(useCase.execute(INPUT)).rejects.toMatchObject({
        message: 'Invalid credentials',
      });
    });
  });

  // ─── TC-3: sin estudio activo ─────────────────────────────────────────────

  describe('TC-3: sin estudio activo (NO_ACTIVE_STUDIO)', () => {
    it('lanza UnauthorizedException cuando el usuario no tiene estudios activos', async () => {
      const { useCase } = await buildUseCase({
        membershipFindActiveStudiosForUser: jest.fn().mockResolvedValue([]),
      });

      await expect(useCase.execute(INPUT)).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('incluye code: NO_ACTIVE_STUDIO en el response del error para diferenciarlo del 401 genérico', async () => {
      const { useCase } = await buildUseCase({
        membershipFindActiveStudiosForUser: jest.fn().mockResolvedValue([]),
      });

      const error = await useCase.execute(INPUT).catch((e: UnauthorizedException) => e);

      expect((error as UnauthorizedException).getResponse()).toMatchObject({
        code: 'NO_ACTIVE_STUDIO',
        message: expect.any(String),
      });
    });
  });

  // ─── TC-4: rol de membresía ───────────────────────────────────────────────

  describe('TC-4: rol de membresía', () => {
    it('usa el role de la membresía cuando la encuentra (FOUNDER)', async () => {
      const { useCase, mocks } = await buildUseCase();
      await useCase.execute(INPUT);

      const [payload] = mocks.jwtSign.mock.calls[0];
      expect(payload.role).toBe(StudioRole.FOUNDER);
    });

    it('usa ARTIST como role fallback cuando no hay membresía en la tabla', async () => {
      const { useCase, mocks } = await buildUseCase({
        membershipFindByUserAndStudio: jest.fn().mockResolvedValue(null),
      });
      await useCase.execute(INPUT);

      const [payload] = mocks.jwtSign.mock.calls[0];
      expect(payload.role).toBe(StudioRole.ARTIST);
    });
  });
});

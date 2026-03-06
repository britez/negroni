import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { RefreshTokensUseCase, RefreshTokensInput } from './refresh-tokens.use-case';
import { USER_REPOSITORY } from '@/domain/users/user.repository.port';
import { User } from '@/domain/users/user.entity';
import { StudioRole } from '@/common/enums/studio-role.enum';
import { JwtPayload } from '@/common/decorators/current-user.decorator';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const NOW = new Date('2025-01-01T00:00:00Z');

const mockUser = new User(
  'user-1',
  'founder@ink.ar',
  '$2b$10$hashedpasswordthatisenoughchars12',
  'Founder Name',
  NOW,
  NOW,
);

const VALID_PAYLOAD: JwtPayload = {
  sub: mockUser.id,
  studioId: 'studio-1',
  role: StudioRole.FOUNDER,
};

const INPUT: RefreshTokensInput = { refreshToken: 'valid.refresh.token.here.long.enough' };

// ─── Factory ─────────────────────────────────────────────────────────────────

interface ModuleOverrides {
  userFindById?: jest.Mock;
  jwtVerify?: jest.Mock;
  jwtSign?: jest.Mock;
}

async function buildUseCase(overrides: ModuleOverrides = {}): Promise<{
  useCase: RefreshTokensUseCase;
  mocks: Required<ModuleOverrides>;
}> {
  const mocks: Required<ModuleOverrides> = {
    userFindById: overrides.userFindById ?? jest.fn().mockResolvedValue(mockUser),
    jwtVerify: overrides.jwtVerify ?? jest.fn().mockReturnValue(VALID_PAYLOAD),
    jwtSign: overrides.jwtSign ?? jest.fn().mockReturnValue('new-mock-token'),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      RefreshTokensUseCase,
      {
        provide: USER_REPOSITORY,
        useValue: { findById: mocks.userFindById },
      },
      {
        provide: JwtService,
        useValue: { verify: mocks.jwtVerify, sign: mocks.jwtSign },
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

  return { useCase: module.get(RefreshTokensUseCase), mocks };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('RefreshTokensUseCase', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── TC-1: happy path ──────────────────────────────────────────────────────

  describe('TC-1: happy path', () => {
    it('devuelve nuevos accessToken y refreshToken', async () => {
      const { useCase } = await buildUseCase();
      const result = await useCase.execute(INPUT);

      expect(result.accessToken).toBe('new-mock-token');
      expect(result.refreshToken).toBe('new-mock-token');
    });

    it('no incluye password en el user del resultado', async () => {
      const { useCase } = await buildUseCase();
      const result = await useCase.execute(INPUT);

      expect(result.user).not.toHaveProperty('password');
      expect(result.user.id).toBe(mockUser.id);
    });

    it('llama a jwtService.verify con el refreshToken y el refreshSecret correcto', async () => {
      const { useCase, mocks } = await buildUseCase();
      await useCase.execute(INPUT);

      expect(mocks.jwtVerify).toHaveBeenCalledWith(INPUT.refreshToken, {
        secret: 'test-refresh-secret',
      });
    });

    it('emite los nuevos tokens con el mismo studioId y role del payload original', async () => {
      const { useCase, mocks } = await buildUseCase();
      await useCase.execute(INPUT);

      // sign se llama 2 veces: accessToken + refreshToken
      expect(mocks.jwtSign).toHaveBeenCalledTimes(2);
      const [payload] = mocks.jwtSign.mock.calls[0];
      expect(payload).toMatchObject({
        sub: mockUser.id,
        studioId: VALID_PAYLOAD.studioId,
        role: VALID_PAYLOAD.role,
      });
    });

    it('busca el usuario en la DB usando el sub del payload JWT', async () => {
      const { useCase, mocks } = await buildUseCase();
      await useCase.execute(INPUT);

      expect(mocks.userFindById).toHaveBeenCalledWith(VALID_PAYLOAD.sub);
    });
  });

  // ─── TC-2: token inválido o expirado ──────────────────────────────────────

  describe('TC-2: token inválido o expirado', () => {
    it('lanza UnauthorizedException cuando jwtService.verify lanza (token expirado)', async () => {
      const { useCase } = await buildUseCase({
        jwtVerify: jest.fn().mockImplementation(() => {
          throw new Error('jwt expired');
        }),
      });

      await expect(useCase.execute(INPUT)).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('lanza UnauthorizedException cuando jwtService.verify lanza (firma inválida)', async () => {
      const { useCase } = await buildUseCase({
        jwtVerify: jest.fn().mockImplementation(() => {
          throw new Error('invalid signature');
        }),
      });

      await expect(useCase.execute(INPUT)).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('usa el mensaje correcto para token inválido o expirado', async () => {
      const { useCase } = await buildUseCase({
        jwtVerify: jest.fn().mockImplementation(() => {
          throw new Error('jwt malformed');
        }),
      });

      await expect(useCase.execute(INPUT)).rejects.toMatchObject({
        message: 'Invalid or expired refresh token',
      });
    });
  });

  // ─── TC-3: usuario no encontrado ──────────────────────────────────────────

  describe('TC-3: usuario no encontrado después de verificar el token', () => {
    it('lanza UnauthorizedException si el usuario fue eliminado después de emitir el token', async () => {
      const { useCase } = await buildUseCase({
        userFindById: jest.fn().mockResolvedValue(null),
      });

      await expect(useCase.execute(INPUT)).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('usa el mismo mensaje genérico (no revela que el usuario no existe)', async () => {
      const { useCase } = await buildUseCase({
        userFindById: jest.fn().mockResolvedValue(null),
      });

      await expect(useCase.execute(INPUT)).rejects.toMatchObject({
        message: 'Invalid or expired refresh token',
      });
    });

    it('no llama a jwtService.sign cuando el usuario no existe', async () => {
      const { useCase, mocks } = await buildUseCase({
        userFindById: jest.fn().mockResolvedValue(null),
      });

      await useCase.execute(INPUT).catch(() => undefined);

      expect(mocks.jwtSign).not.toHaveBeenCalled();
    });
  });
});

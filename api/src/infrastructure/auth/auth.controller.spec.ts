import { INestApplication, UnauthorizedException, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';

import { RegisterFounderUseCase } from '@/application/auth/use-cases/register-founder.use-case';
import { LoginUseCase } from '@/application/auth/use-cases/login.use-case';
import { RefreshTokensUseCase } from '@/application/auth/use-cases/refresh-tokens.use-case';
import { HttpExceptionFilter, AllExceptionsFilter } from '@/common/filters/http-exception.filter';
import { TransformInterceptor } from '@/common/interceptors/transform.interceptor';
import { UserAlreadyExistsException } from '@/domain/users/user.exceptions';
import { StudioSlugAlreadyExistsException } from '@/domain/studios/studio.exceptions';
import { AuthController } from './auth.controller';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const MOCK_USER = {
  id: 'user-uuid-1',
  email: 'maria@inkstudio.ar',
  fullName: 'María García',
  createdAt: new Date('2025-01-01T00:00:00Z'),
  updatedAt: new Date('2025-01-01T00:00:00Z'),
};

const MOCK_TOKENS = {
  accessToken: 'mock.access.token',
  refreshToken: 'mock.refresh.token',
  user: MOCK_USER,
};

const REGISTER_BODY = {
  email: 'maria@inkstudio.ar',
  password: 'MyPass123!',
  fullName: 'María García',
  studioName: 'Ink Soul Tattoo',
  studioSlug: 'ink-soul-tattoo',
};

const LOGIN_BODY = {
  email: 'maria@inkstudio.ar',
  password: 'MyPass123!',
};

// ─── Suite ────────────────────────────────────────────────────────────────────

describe('AuthController', () => {
  let app: INestApplication;
  let registerUseCase: jest.Mocked<RegisterFounderUseCase>;
  let loginUseCase: jest.Mocked<LoginUseCase>;
  let refreshUseCase: jest.Mocked<RefreshTokensUseCase>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: RegisterFounderUseCase,
          useValue: { execute: jest.fn().mockResolvedValue(MOCK_TOKENS) },
        },
        {
          provide: LoginUseCase,
          useValue: { execute: jest.fn().mockResolvedValue(MOCK_TOKENS) },
        },
        {
          provide: RefreshTokensUseCase,
          useValue: {
            execute: jest.fn().mockResolvedValue({
              accessToken: MOCK_TOKENS.accessToken,
              refreshToken: MOCK_TOKENS.refreshToken,
            }),
          },
        },
      ],
    }).compile();

    app = module.createNestApplication() as INestApplication;
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    // AllExceptions first (outermost), HttpException inner — mirrors main.ts order
    app.useGlobalFilters(new AllExceptionsFilter(), new HttpExceptionFilter());
    app.useGlobalInterceptors(new TransformInterceptor());
    await app.init();

    registerUseCase = module.get(RegisterFounderUseCase);
    loginUseCase = module.get(LoginUseCase);
    refreshUseCase = module.get(RefreshTokensUseCase);
  });

  afterEach(() => app.close());

  // ─── POST /auth/register ───────────────────────────────────────────────────

  describe('POST /api/v1/auth/register', () => {
    it('201 — happy path: devuelve accessToken, refreshToken y user sin password', async () => {
      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(REGISTER_BODY)
        .expect(201);

      expect(body.data.accessToken).toBe(MOCK_TOKENS.accessToken);
      expect(body.data.refreshToken).toBe(MOCK_TOKENS.refreshToken);
      expect(body.data.user.id).toBe(MOCK_USER.id);
      expect(body.data.user.email).toBe(MOCK_USER.email);
      expect(body.data.user.fullName).toBe(MOCK_USER.fullName);
      expect(body.data.user.password).toBeUndefined();
      expect(registerUseCase.execute).toHaveBeenCalledWith({
        email: REGISTER_BODY.email,
        password: REGISTER_BODY.password,
        fullName: REGISTER_BODY.fullName,
        studioName: REGISTER_BODY.studioName,
        studioSlug: REGISTER_BODY.studioSlug,
      });
    });

    it('409 — email ya registrado: lanza UserAlreadyExistsException', async () => {
      (registerUseCase.execute as jest.Mock).mockRejectedValueOnce(
        new UserAlreadyExistsException(REGISTER_BODY.email),
      );

      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(REGISTER_BODY)
        .expect(409);

      expect(body.statusCode).toBe(409);
      expect(body.message).toContain(REGISTER_BODY.email);
    });

    it('409 — slug irresolvable después de 5 intentos', async () => {
      (registerUseCase.execute as jest.Mock).mockRejectedValueOnce(
        new StudioSlugAlreadyExistsException(REGISTER_BODY.studioSlug),
      );

      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(REGISTER_BODY)
        .expect(409);

      expect(body.statusCode).toBe(409);
    });

    it('400 — password sin mayúscula', async () => {
      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ ...REGISTER_BODY, password: 'nouppercase1' })
        .expect(400);

      expect(body.message).toContain('Password must contain at least one uppercase letter');
    });

    it('400 — password sin número', async () => {
      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ ...REGISTER_BODY, password: 'NoNumbers!' })
        .expect(400);

      expect(body.message).toContain('Password must contain at least one number');
    });

    it('400 — slug con caracteres inválidos (espacios y símbolos)', async () => {
      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ ...REGISTER_BODY, studioSlug: 'mi estudio!' })
        .expect(400);

      expect(body.message).toContain('Slug must only contain lowercase letters, numbers and hyphens');
    });

    it('400 — email con formato inválido', async () => {
      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ ...REGISTER_BODY, email: 'not-an-email' })
        .expect(400);

      expect(body.statusCode).toBe(400);
    });

    it('400 — body vacío: faltan todos los campos requeridos', async () => {
      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({})
        .expect(400);

      expect(body.statusCode).toBe(400);
      expect(registerUseCase.execute).not.toHaveBeenCalled();
    });
  });

  // ─── POST /auth/login ──────────────────────────────────────────────────────

  describe('POST /api/v1/auth/login', () => {
    it('200 — happy path: devuelve tokens y user', async () => {
      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send(LOGIN_BODY)
        .expect(200);

      expect(body.data.accessToken).toBe(MOCK_TOKENS.accessToken);
      expect(body.data.refreshToken).toBe(MOCK_TOKENS.refreshToken);
      expect(body.data.user.email).toBe(MOCK_USER.email);
      expect(body.data.user.password).toBeUndefined();
      expect(loginUseCase.execute).toHaveBeenCalledWith({
        email: LOGIN_BODY.email,
        password: LOGIN_BODY.password,
      });
    });

    it('401 — credenciales inválidas', async () => {
      (loginUseCase.execute as jest.Mock).mockRejectedValueOnce(
        new UnauthorizedException('Invalid credentials'),
      );

      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send(LOGIN_BODY)
        .expect(401);

      expect(body.statusCode).toBe(401);
      expect(body.message).toBe('Invalid credentials');
    });

    it('401 — sin estudio activo: devuelve code NO_ACTIVE_STUDIO en el body', async () => {
      (loginUseCase.execute as jest.Mock).mockRejectedValueOnce(
        new UnauthorizedException({
          code: 'NO_ACTIVE_STUDIO',
          message: 'No active studio found for this user',
        }),
      );

      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send(LOGIN_BODY)
        .expect(401);

      expect(body.statusCode).toBe(401);
      expect(body.code).toBe('NO_ACTIVE_STUDIO');
    });

    it('400 — body vacío: faltan email y password', async () => {
      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({})
        .expect(400);

      expect(body.statusCode).toBe(400);
      expect(loginUseCase.execute).not.toHaveBeenCalled();
    });
  });

  // ─── POST /auth/refresh ────────────────────────────────────────────────────

  describe('POST /api/v1/auth/refresh', () => {
    it('200 — happy path: devuelve nuevos accessToken y refreshToken (sin user)', async () => {
      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: MOCK_TOKENS.refreshToken })
        .expect(200);

      expect(body.data.accessToken).toBe(MOCK_TOKENS.accessToken);
      expect(body.data.refreshToken).toBe(MOCK_TOKENS.refreshToken);
      expect(body.data.user).toBeUndefined();
      expect(refreshUseCase.execute).toHaveBeenCalledWith({
        refreshToken: MOCK_TOKENS.refreshToken,
      });
    });

    it('401 — refresh token inválido o expirado', async () => {
      (refreshUseCase.execute as jest.Mock).mockRejectedValueOnce(
        new UnauthorizedException('Invalid or expired refresh token'),
      );

      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: MOCK_TOKENS.refreshToken })
        .expect(401);

      expect(body.statusCode).toBe(401);
      expect(body.message).toBe('Invalid or expired refresh token');
    });

    it('400 — refreshToken demasiado corto (MinLength 10)', async () => {
      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'short' })
        .expect(400);

      expect(body.statusCode).toBe(400);
      expect(refreshUseCase.execute).not.toHaveBeenCalled();
    });

    it('400 — body vacío: falta refreshToken', async () => {
      const { body } = await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({})
        .expect(400);

      expect(body.statusCode).toBe(400);
      expect(refreshUseCase.execute).not.toHaveBeenCalled();
    });
  });
});

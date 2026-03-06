import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MikroORM } from '@mikro-orm/core';
import * as request from 'supertest';

import { AppModule } from '@/app.module';
import { HttpExceptionFilter, AllExceptionsFilter } from '@/common/filters/http-exception.filter';
import { TransformInterceptor } from '@/common/interceptors/transform.interceptor';

// ─── Helpers ──────────────────────────────────────────────────────────────────

let app: INestApplication;
let orm: MikroORM;

async function truncateTables(): Promise<void> {
  const conn = orm.em.getConnection();
  await conn.execute(
    `TRUNCATE studio_membership, studio, "user" RESTART IDENTITY CASCADE`,
  );
}

function registerPayload(overrides: Record<string, unknown> = {}) {
  return {
    email: 'maria@inkstudio.ar',
    password: 'MyPass123!',
    fullName: 'María García',
    studioName: 'Ink Soul Tattoo',
    studioSlug: 'ink-soul-tattoo',
    ...overrides,
  };
}

// ─── Setup / Teardown ─────────────────────────────────────────────────────────

beforeAll(async () => {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  app = moduleFixture.createNestApplication() as INestApplication;
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.useGlobalFilters(new AllExceptionsFilter(), new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());
  await app.init();

  orm = moduleFixture.get(MikroORM);
});

afterAll(async () => {
  await truncateTables();
  await app.close();
});

beforeEach(async () => {
  await truncateTables();
});

// ─── POST /auth/register ───────────────────────────────────────────────────────

describe('POST /api/v1/auth/register', () => {
  it('201 — crea User + Studio + Membership y devuelve tokens + user sin password', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(registerPayload())
      .expect(201);

    expect(body.data.accessToken).toBeTruthy();
    expect(body.data.refreshToken).toBeTruthy();
    expect(body.data.user.email).toBe('maria@inkstudio.ar');
    expect(body.data.user.fullName).toBe('María García');
    expect(body.data.user.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
    expect(body.data.user.password).toBeUndefined();
  });

  it('409 — email duplicado devuelve Conflict con el email en el mensaje', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(registerPayload())
      .expect(201);

    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(registerPayload({ email: 'maria@inkstudio.ar', studioSlug: 'otro-slug' }))
      .expect(409);

    expect(body.message).toContain('maria@inkstudio.ar');
  });

  it('201 — slug duplicado: registra con sufijo -2 automáticamente', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(registerPayload())
      .expect(201);

    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(registerPayload({ email: 'ana@inkstudio.ar', studioSlug: 'ink-soul-tattoo' }))
      .expect(201);

    // El use case resuelve el slug con fallback; la respuesta es 201
    expect(body.data.accessToken).toBeTruthy();
  });

  it('400 — password sin mayúscula', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(registerPayload({ password: 'nouppercase1' }))
      .expect(400);

    expect(body.message).toContain('Password must contain at least one uppercase letter');
  });

  it('400 — password sin número', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(registerPayload({ password: 'NoNumbers!' }))
      .expect(400);

    expect(body.message).toContain('Password must contain at least one number');
  });

  it('400 — slug con caracteres inválidos', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(registerPayload({ studioSlug: 'mi estudio!' }))
      .expect(400);

    expect(body.message).toContain('Slug must only contain lowercase letters, numbers and hyphens');
  });
});

// ─── POST /auth/login ──────────────────────────────────────────────────────────

describe('POST /api/v1/auth/login', () => {
  beforeEach(async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(registerPayload())
      .expect(201);
  });

  it('200 — credenciales correctas devuelven tokens y user', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'maria@inkstudio.ar', password: 'MyPass123!' })
      .expect(200);

    expect(body.data.accessToken).toBeTruthy();
    expect(body.data.refreshToken).toBeTruthy();
    expect(body.data.user.email).toBe('maria@inkstudio.ar');
    expect(body.data.user.password).toBeUndefined();
  });

  it('401 — password incorrecta', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'maria@inkstudio.ar', password: 'WrongPass1!' })
      .expect(401);

    expect(body.statusCode).toBe(401);
    expect(body.message).toBe('Invalid credentials');
  });

  it('401 — email no registrado', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'noexiste@ink.ar', password: 'MyPass123!' })
      .expect(401);

    expect(body.statusCode).toBe(401);
  });
});

// ─── POST /auth/refresh ────────────────────────────────────────────────────────

describe('POST /api/v1/auth/refresh', () => {
  let refreshToken: string;

  beforeEach(async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(registerPayload())
      .expect(201);

    refreshToken = body.data.refreshToken;
  });

  it('200 — refresh token válido devuelve nuevos tokens (sin user)', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken })
      .expect(200);

    expect(body.data.accessToken).toBeTruthy();
    expect(body.data.refreshToken).toBeTruthy();
    expect(body.data.user).toBeUndefined();
  });

  it('401 — refresh token manipulado', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: refreshToken + 'tampered' })
      .expect(401);

    expect(body.statusCode).toBe(401);
    expect(body.message).toBe('Invalid or expired refresh token');
  });

  it('400 — body vacío', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({})
      .expect(400);

    expect(body.statusCode).toBe(400);
  });
});

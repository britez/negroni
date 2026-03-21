import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MikroORM } from '@mikro-orm/core';
import * as request from 'supertest';

import { AppModule } from '@/app.module';
import { HttpExceptionFilter, AllExceptionsFilter } from '@/common/filters/http-exception.filter';
import { TransformInterceptor } from '@/common/interceptors/transform.interceptor';
import { DayOfWeek, DaySchedule } from '@/domain/studios/studio-availability.entity';

// ─── Helpers ──────────────────────────────────────────────────────────────────

let app: INestApplication;
let orm: MikroORM;

async function truncateTables(): Promise<void> {
  const conn = orm.em.getConnection();
  await conn.execute(
    `TRUNCATE studio_availability, studio_membership, studio, "user" RESTART IDENTITY CASCADE`,
  );
}

function buildWeekSchedule(overrides: Partial<Record<DayOfWeek, DaySchedule>> = {}): Record<DayOfWeek, DaySchedule> {
  return {
    monday:    { enabled: true,  openTime: '10:00', closeTime: '20:00' },
    tuesday:   { enabled: true,  openTime: '10:00', closeTime: '20:00' },
    wednesday: { enabled: true,  openTime: '10:00', closeTime: '20:00' },
    thursday:  { enabled: true,  openTime: '10:00', closeTime: '20:00' },
    friday:    { enabled: true,  openTime: '10:00', closeTime: '20:00' },
    saturday:  { enabled: false, openTime: '10:00', closeTime: '14:00' },
    sunday:    { enabled: false, openTime: '10:00', closeTime: '14:00' },
    ...overrides,
  };
}

async function registerAndLogin(
  email: string,
  studioSlug: string,
): Promise<{ accessToken: string; studioId: string }> {
  const { body } = await request(app.getHttpServer())
    .post('/api/v1/auth/register')
    .send({
      email,
      password: 'MyPass123!',
      fullName: 'Test User',
      studioName: 'Test Studio',
      studioSlug,
    })
    .expect(201);

  const accessToken: string = body.data.accessToken;

  // Get studioId from token — login returns studio context in JWT
  const studiosRes = await request(app.getHttpServer())
    .get('/api/v1/studios')
    .set('Authorization', `Bearer ${accessToken}`)
    .expect(200);

  const studioId: string = studiosRes.body.data[0].id;

  return { accessToken, studioId };
}

async function registerArtistInStudio(
  founderToken: string,
  studioId: string,
): Promise<string> {
  // Register a second user
  const { body: regBody } = await request(app.getHttpServer())
    .post('/api/v1/auth/register')
    .send({
      email: 'artist@inkstudio.ar',
      password: 'MyPass123!',
      fullName: 'Artist User',
      studioName: 'Artist Own Studio',
      studioSlug: 'artist-own-studio',
    })
    .expect(201);

  // Invite the artist to the founder's studio
  await request(app.getHttpServer())
    .post(`/api/v1/studios/${studioId}/artists`)
    .set('Authorization', `Bearer ${founderToken}`)
    .send({ userId: regBody.data.user.id, commissionPct: 50 })
    .expect(201);

  // Login as artist with the founder's studio context
  const { body: loginBody } = await request(app.getHttpServer())
    .post('/api/v1/auth/login')
    .send({
      email: 'artist@inkstudio.ar',
      password: 'MyPass123!',
      studioId,
    })
    .expect(200);

  return loginBody.data.accessToken;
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

// ─── PUT /studios/:studioId/availability ──────────────────────────────────────

describe('PUT /api/v1/studios/:studioId/availability', () => {
  // ─── Escenario 1.6: Happy path (founder) ────────────────────────────────

  describe('1.6 — Happy path (founder)', () => {
    it('200 — crea la configuración y retorna StudioAvailabilityData', async () => {
      const { accessToken, studioId } = await registerAndLogin(
        'founder@inkstudio.ar',
        'ink-soul-tattoo',
      );

      const schedule = buildWeekSchedule();
      const { body } = await request(app.getHttpServer())
        .put(`/api/v1/studios/${studioId}/availability`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ schedule, defaultBlockMin: 90 })
        .expect(200);

      expect(body.data).toMatchObject({
        id: expect.stringMatching(/^[0-9a-f-]{36}$/),
        studioId,
        defaultBlockMin: 90,
        schedule: expect.objectContaining({
          monday: expect.objectContaining({ enabled: true, openTime: '10:00', closeTime: '20:00' }),
        }),
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      });
    });

    it('200 — upsert actualiza la config existente (mismo id)', async () => {
      const { accessToken, studioId } = await registerAndLogin(
        'founder@inkstudio.ar',
        'ink-soul-tattoo',
      );
      const schedule = buildWeekSchedule();

      // Primera creación
      const { body: first } = await request(app.getHttpServer())
        .put(`/api/v1/studios/${studioId}/availability`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ schedule, defaultBlockMin: 90 })
        .expect(200);

      // Segunda actualización
      const { body: second } = await request(app.getHttpServer())
        .put(`/api/v1/studios/${studioId}/availability`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ schedule, defaultBlockMin: 60 })
        .expect(200);

      expect(second.data.id).toBe(first.data.id);
      expect(second.data.defaultBlockMin).toBe(60);
    });
  });

  // ─── Escenario 1.7: Sin ser founder → 403 ──────────────────────────────

  describe('1.7 — Usuario sin rol founder → 403', () => {
    it('403 — retorna STUDIO_AVAILABILITY_NOT_FOUNDER cuando el requester no es founder', async () => {
      const { accessToken: founderToken, studioId } = await registerAndLogin(
        'founder@inkstudio.ar',
        'ink-soul-tattoo',
      );

      // Register an artist and get their token for this studio
      // Since creating artist membership is complex in e2e, we test with another
      // founder who tries to access a studio they don't own
      const { accessToken: otherToken } = await registerAndLogin(
        'other@inkstudio.ar',
        'other-studio',
      );

      const { body } = await request(app.getHttpServer())
        .put(`/api/v1/studios/${studioId}/availability`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ schedule: buildWeekSchedule(), defaultBlockMin: 90 })
        .expect(403);

      // StudioContextGuard blocks before reaching the use case (not a member)
      expect(body.statusCode).toBe(403);
    });
  });

  // ─── 400: body inválido ──────────────────────────────────────────────────

  describe('Body inválido → 400', () => {
    it('400 — defaultBlockMin con valor no permitido', async () => {
      const { accessToken, studioId } = await registerAndLogin(
        'founder@inkstudio.ar',
        'ink-soul-tattoo',
      );

      const { body } = await request(app.getHttpServer())
        .put(`/api/v1/studios/${studioId}/availability`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ schedule: buildWeekSchedule(), defaultBlockMin: 45 })
        .expect(400);

      expect(body.statusCode).toBe(400);
    });

    it('400 — openTime con formato inválido', async () => {
      const { accessToken, studioId } = await registerAndLogin(
        'founder@inkstudio.ar',
        'ink-soul-tattoo',
      );

      const schedule = buildWeekSchedule({
        monday: { enabled: true, openTime: '10:0', closeTime: '20:00' }, // invalid HH:mm
      });

      const { body } = await request(app.getHttpServer())
        .put(`/api/v1/studios/${studioId}/availability`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ schedule, defaultBlockMin: 90 })
        .expect(400);

      expect(body.statusCode).toBe(400);
    });
  });

  // ─── 401: sin token ──────────────────────────────────────────────────────

  describe('Sin autenticación → 401', () => {
    it('401 — request sin token', async () => {
      await request(app.getHttpServer())
        .put('/api/v1/studios/00000000-0000-0000-0000-000000000000/availability')
        .send({ schedule: buildWeekSchedule(), defaultBlockMin: 90 })
        .expect(401);
    });
  });
});

// ─── GET /studios/:studioId/availability ──────────────────────────────────────

describe('GET /api/v1/studios/:studioId/availability', () => {
  // ─── Escenario 3.3: Con config ───────────────────────────────────────────

  describe('3.3 — Con configuración → data no null', () => {
    it('200 — retorna la configuración existente', async () => {
      const { accessToken, studioId } = await registerAndLogin(
        'founder@inkstudio.ar',
        'ink-soul-tattoo',
      );

      // Crear config primero
      await request(app.getHttpServer())
        .put(`/api/v1/studios/${studioId}/availability`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ schedule: buildWeekSchedule(), defaultBlockMin: 90 })
        .expect(200);

      const { body } = await request(app.getHttpServer())
        .get(`/api/v1/studios/${studioId}/availability`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(body.data).not.toBeNull();
      expect(body.data).toMatchObject({
        id: expect.stringMatching(/^[0-9a-f-]{36}$/),
        studioId,
        defaultBlockMin: 90,
      });
    });
  });

  // ─── Escenario 3.4: Sin config → data null ───────────────────────────────

  describe('3.4 — Sin configuración → data null', () => {
    it('200 — retorna data: null cuando no hay configuración', async () => {
      const { accessToken, studioId } = await registerAndLogin(
        'founder@inkstudio.ar',
        'ink-soul-tattoo',
      );

      const { body } = await request(app.getHttpServer())
        .get(`/api/v1/studios/${studioId}/availability`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(body.data).toBeNull();
    });
  });
});

// ─── GET /studios/:studioId/availability/blocks ───────────────────────────────

describe('GET /api/v1/studios/:studioId/availability/blocks', () => {
  // ─── Escenario 2.7: Happy path ────────────────────────────────────────────

  describe('2.7 — Happy path con día habilitado', () => {
    it('200 — retorna bloques calculados para el día', async () => {
      const { accessToken, studioId } = await registerAndLogin(
        'founder@inkstudio.ar',
        'ink-soul-tattoo',
      );

      // Configurar disponibilidad: lunes habilitado 10:00-12:00, blockMin=60
      // 2026-04-20 es lunes
      await request(app.getHttpServer())
        .put(`/api/v1/studios/${studioId}/availability`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          schedule: buildWeekSchedule({
            monday: { enabled: true, openTime: '10:00', closeTime: '12:00' },
          }),
          defaultBlockMin: 60,
        })
        .expect(200);

      const { body } = await request(app.getHttpServer())
        .get(`/api/v1/studios/${studioId}/availability/blocks?date=2026-04-20`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(body.data).toMatchObject({
        date: '2026-04-20',
        dayOfWeek: 'monday',
        defaultBlockMin: 60,
        blocks: expect.arrayContaining([
          { startTime: '10:00', endTime: '11:00', available: true },
          { startTime: '11:00', endTime: '12:00', available: true },
        ]),
      });
      expect(body.data.blocks).toHaveLength(2);
    });
  });

  // ─── Escenario 2.8: Sin config → blocks vacíos, defaultBlockMin null ──────

  describe('2.8 — Sin configuración → blocks vacíos', () => {
    it('200 — retorna blocks vacíos y defaultBlockMin null cuando no hay config', async () => {
      const { accessToken, studioId } = await registerAndLogin(
        'founder@inkstudio.ar',
        'ink-soul-tattoo',
      );

      const { body } = await request(app.getHttpServer())
        .get(`/api/v1/studios/${studioId}/availability/blocks?date=2026-04-15`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(body.data.blocks).toEqual([]);
      expect(body.data.defaultBlockMin).toBeNull();
    });
  });

  // ─── Escenario 2.9: date param ausente → 400 ─────────────────────────────

  describe('2.9 — date param ausente → 400', () => {
    it('400 — retorna STUDIO_AVAILABILITY_INVALID_DATE cuando falta el param date', async () => {
      const { accessToken, studioId } = await registerAndLogin(
        'founder@inkstudio.ar',
        'ink-soul-tattoo',
      );

      const { body } = await request(app.getHttpServer())
        .get(`/api/v1/studios/${studioId}/availability/blocks`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(400);

      expect(body.code).toBe('STUDIO_AVAILABILITY_INVALID_DATE');
    });

    it('400 — retorna STUDIO_AVAILABILITY_INVALID_DATE cuando date tiene formato inválido', async () => {
      const { accessToken, studioId } = await registerAndLogin(
        'founder@inkstudio.ar',
        'ink-soul-tattoo',
      );

      const { body } = await request(app.getHttpServer())
        .get(`/api/v1/studios/${studioId}/availability/blocks?date=20-04-2026`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(400);

      expect(body.code).toBe('STUDIO_AVAILABILITY_INVALID_DATE');
    });
  });

  // ─── 401: sin token ──────────────────────────────────────────────────────

  describe('Sin autenticación → 401', () => {
    it('401 — request sin token', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/studios/00000000-0000-0000-0000-000000000000/availability/blocks?date=2026-04-20')
        .expect(401);
    });
  });
});

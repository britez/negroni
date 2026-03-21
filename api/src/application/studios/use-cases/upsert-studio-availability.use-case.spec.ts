import { Test, TestingModule } from '@nestjs/testing';
import {
  UpsertStudioAvailabilityUseCase,
  UpsertStudioAvailabilityInput,
} from './upsert-studio-availability.use-case';
import { STUDIO_REPOSITORY } from '@/domain/studios/studio.repository.port';
import { STUDIO_MEMBERSHIP_REPOSITORY } from '@/domain/studios/studio.repository.port';
import { STUDIO_AVAILABILITY_REPOSITORY } from '@/domain/studios/studio-availability.repository.port';
import { Studio, StudioMembership } from '@/domain/studios/studio.entity';
import { StudioAvailability, DayOfWeek, DaySchedule } from '@/domain/studios/studio-availability.entity';
import { StudioNotFoundException } from '@/domain/studios/studio.exceptions';
import {
  StudioAvailabilityForbiddenException,
  StudioAvailabilityInvalidScheduleException,
} from '@/domain/studios/studio-availability.exceptions';
import { StudioRole } from '@/common/enums/studio-role.enum';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const NOW = new Date('2026-01-01T00:00:00Z');

const mockStudio = new Studio(
  'studio-1',
  'Test Studio',
  'test-studio',
  'founder-1',
  'free',
  undefined,
  undefined,
  NOW,
  NOW,
);

const mockFounderMembership = new StudioMembership(
  'membership-1',
  'studio-1',
  'founder-1',
  StudioRole.FOUNDER,
  'active',
  undefined,
  undefined,
  NOW,
  NOW,
);

const mockArtistMembership = new StudioMembership(
  'membership-2',
  'studio-1',
  'artist-1',
  StudioRole.ARTIST,
  'active',
  undefined,
  undefined,
  NOW,
  NOW,
);

const buildSchedule = (): Record<DayOfWeek, DaySchedule> => ({
  monday:    { enabled: true,  openTime: '10:00', closeTime: '20:00' },
  tuesday:   { enabled: true,  openTime: '10:00', closeTime: '20:00' },
  wednesday: { enabled: true,  openTime: '10:00', closeTime: '20:00' },
  thursday:  { enabled: true,  openTime: '10:00', closeTime: '20:00' },
  friday:    { enabled: true,  openTime: '10:00', closeTime: '20:00' },
  saturday:  { enabled: false, openTime: '10:00', closeTime: '14:00' },
  sunday:    { enabled: false, openTime: '10:00', closeTime: '14:00' },
});

const BASE_INPUT: UpsertStudioAvailabilityInput = {
  studioId: 'studio-1',
  requesterId: 'founder-1',
  schedule: buildSchedule(),
  defaultBlockMin: 90,
};

const mockExistingAvailability = new StudioAvailability(
  'avail-1',
  'studio-1',
  buildSchedule(),
  90,
  NOW,
  NOW,
);

// ─── Factory ──────────────────────────────────────────────────────────────────

interface ModuleOverrides {
  studioFindById?: jest.Mock;
  membershipFindByUserAndStudio?: jest.Mock;
  availabilityFindByStudio?: jest.Mock;
  availabilitySave?: jest.Mock;
}

async function buildUseCase(overrides: ModuleOverrides = {}): Promise<{
  useCase: UpsertStudioAvailabilityUseCase;
  mocks: Required<ModuleOverrides>;
}> {
  const mocks: Required<ModuleOverrides> = {
    studioFindById:
      overrides.studioFindById ?? jest.fn().mockResolvedValue(mockStudio),
    membershipFindByUserAndStudio:
      overrides.membershipFindByUserAndStudio ??
      jest.fn().mockResolvedValue(mockFounderMembership),
    availabilityFindByStudio:
      overrides.availabilityFindByStudio ?? jest.fn().mockResolvedValue(null),
    availabilitySave:
      overrides.availabilitySave ??
      jest.fn().mockImplementation((a: StudioAvailability) => Promise.resolve(a)),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      UpsertStudioAvailabilityUseCase,
      {
        provide: STUDIO_REPOSITORY,
        useValue: { findById: mocks.studioFindById },
      },
      {
        provide: STUDIO_MEMBERSHIP_REPOSITORY,
        useValue: { findByUserAndStudio: mocks.membershipFindByUserAndStudio },
      },
      {
        provide: STUDIO_AVAILABILITY_REPOSITORY,
        useValue: {
          findByStudio: mocks.availabilityFindByStudio,
          save: mocks.availabilitySave,
        },
      },
    ],
  }).compile();

  return { useCase: module.get(UpsertStudioAvailabilityUseCase), mocks };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('UpsertStudioAvailabilityUseCase', () => {
  afterEach(() => jest.clearAllMocks());

  // ─── Escenario 1.1: Crear config nueva ────────────────────────────────────

  describe('1.1 — Crear configuración nueva', () => {
    it('persiste una nueva entidad cuando no existe configuración previa', async () => {
      const { useCase, mocks } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(null),
      });

      const result = await useCase.execute(BASE_INPUT);

      expect(mocks.availabilitySave).toHaveBeenCalledTimes(1);
      expect(result).toBeInstanceOf(StudioAvailability);
      expect(result.studioId).toBe('studio-1');
      expect(result.defaultBlockMin).toBe(90);
    });

    it('genera un nuevo UUID para la entidad creada', async () => {
      const { useCase, mocks } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(null),
      });

      await useCase.execute(BASE_INPUT);

      const saved: StudioAvailability = mocks.availabilitySave.mock.calls[0][0];
      expect(saved.id).toBeDefined();
      expect(saved.id).toHaveLength(36); // UUID v4
    });
  });

  // ─── Escenario 1.2: Actualizar existente (upsert) ─────────────────────────

  describe('1.2 — Actualizar configuración existente (upsert)', () => {
    it('muta los campos de la entidad existente y persiste el mismo id', async () => {
      const { useCase, mocks } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(mockExistingAvailability),
      });

      const result = await useCase.execute({ ...BASE_INPUT, defaultBlockMin: 60 });

      expect(mocks.availabilitySave).toHaveBeenCalledTimes(1);
      const saved: StudioAvailability = mocks.availabilitySave.mock.calls[0][0];
      expect(saved.id).toBe('avail-1'); // mismo id
      expect(result.defaultBlockMin).toBe(60);
    });
  });

  // ─── Escenario 1.3: Requester con rol ARTIST ──────────────────────────────

  describe('1.3 — Requester con rol ARTIST → 403', () => {
    it('lanza StudioAvailabilityForbiddenException cuando el requester es ARTIST', async () => {
      const { useCase } = await buildUseCase({
        membershipFindByUserAndStudio: jest.fn().mockResolvedValue(mockArtistMembership),
      });

      await expect(useCase.execute(BASE_INPUT)).rejects.toBeInstanceOf(
        StudioAvailabilityForbiddenException,
      );
    });

    it('lanza StudioAvailabilityForbiddenException cuando no existe membership', async () => {
      const { useCase } = await buildUseCase({
        membershipFindByUserAndStudio: jest.fn().mockResolvedValue(null),
      });

      await expect(useCase.execute(BASE_INPUT)).rejects.toBeInstanceOf(
        StudioAvailabilityForbiddenException,
      );
    });

    it('no llama a availabilityRepo cuando el requester no es founder', async () => {
      const { useCase, mocks } = await buildUseCase({
        membershipFindByUserAndStudio: jest.fn().mockResolvedValue(mockArtistMembership),
      });

      await useCase.execute(BASE_INPUT).catch(() => undefined);

      expect(mocks.availabilitySave).not.toHaveBeenCalled();
    });
  });

  // ─── Escenario 1.4: Estudio no existe → 404 ───────────────────────────────

  describe('1.4 — Estudio no existe → 404', () => {
    it('lanza StudioNotFoundException cuando el studioId no existe', async () => {
      const { useCase } = await buildUseCase({
        studioFindById: jest.fn().mockResolvedValue(null),
      });

      await expect(useCase.execute(BASE_INPUT)).rejects.toBeInstanceOf(
        StudioNotFoundException,
      );
    });

    it('no consulta membership ni availability cuando el estudio no existe', async () => {
      const { useCase, mocks } = await buildUseCase({
        studioFindById: jest.fn().mockResolvedValue(null),
      });

      await useCase.execute(BASE_INPUT).catch(() => undefined);

      expect(mocks.membershipFindByUserAndStudio).not.toHaveBeenCalled();
      expect(mocks.availabilitySave).not.toHaveBeenCalled();
    });
  });

  // ─── Escenario 1.5: openTime >= closeTime en día habilitado ───────────────

  describe('1.5 — openTime >= closeTime en día habilitado → 400', () => {
    it('lanza StudioAvailabilityInvalidScheduleException cuando openTime >= closeTime', async () => {
      const badSchedule = buildSchedule();
      badSchedule.monday = { enabled: true, openTime: '20:00', closeTime: '10:00' };

      const { useCase } = await buildUseCase();

      await expect(
        useCase.execute({ ...BASE_INPUT, schedule: badSchedule }),
      ).rejects.toBeInstanceOf(StudioAvailabilityInvalidScheduleException);
    });

    it('no lanza excepción cuando openTime >= closeTime en un día DESHABILITADO', async () => {
      const schedule = buildSchedule();
      // saturday disabled, so openTime >= closeTime should be ignored
      schedule.saturday = { enabled: false, openTime: '20:00', closeTime: '10:00' };

      const { useCase, mocks } = await buildUseCase();

      await useCase.execute({ ...BASE_INPUT, schedule });

      expect(mocks.availabilitySave).toHaveBeenCalledTimes(1);
    });
  });
});

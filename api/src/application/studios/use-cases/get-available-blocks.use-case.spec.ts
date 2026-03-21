import { Test, TestingModule } from '@nestjs/testing';
import {
  GetAvailableBlocksUseCase,
  GetAvailableBlocksInput,
} from './get-available-blocks.use-case';
import { STUDIO_REPOSITORY } from '@/domain/studios/studio.repository.port';
import { STUDIO_AVAILABILITY_REPOSITORY } from '@/domain/studios/studio-availability.repository.port';
import { APPOINTMENT_REPOSITORY } from '@/domain/appointments/appointment.repository.port';
import { Studio } from '@/domain/studios/studio.entity';
import { StudioAvailability, DayOfWeek, DaySchedule } from '@/domain/studios/studio-availability.entity';
import { Appointment } from '@/domain/appointments/appointment.entity';
import { StudioNotFoundException } from '@/domain/studios/studio.exceptions';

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

function buildSchedule(overrides: Partial<Record<DayOfWeek, DaySchedule>> = {}): Record<DayOfWeek, DaySchedule> {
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

function buildAvailability(overrides: Partial<Record<DayOfWeek, DaySchedule>> = {}, defaultBlockMin = 60): StudioAvailability {
  return new StudioAvailability(
    'avail-1',
    'studio-1',
    buildSchedule(overrides),
    defaultBlockMin,
    NOW,
    NOW,
  );
}

function buildAppointment(scheduledAtISO: string, durationMin: number, status: string = 'confirmed'): Appointment {
  return new Appointment(
    `apt-${scheduledAtISO}`,
    'studio-1',
    'artist-1',
    'client-1',
    new Date(scheduledAtISO),
    durationMin,
    status as any,
    undefined,
    undefined,
    undefined,
    NOW,
    NOW,
  );
}

// Monday 2026-04-20 (confirmed by UTC date calculation)
const MONDAY_DATE = '2026-04-20';
// Wednesday 2026-04-22
const WEDNESDAY_DATE = '2026-04-22';
// Saturday 2026-04-25
const SATURDAY_DATE = '2026-04-25';

// ─── Factory ──────────────────────────────────────────────────────────────────

interface ModuleOverrides {
  studioFindById?: jest.Mock;
  availabilityFindByStudio?: jest.Mock;
  appointmentFindByStudioAndDate?: jest.Mock;
}

async function buildUseCase(overrides: ModuleOverrides = {}): Promise<{
  useCase: GetAvailableBlocksUseCase;
  mocks: Required<ModuleOverrides>;
}> {
  const mocks: Required<ModuleOverrides> = {
    studioFindById:
      overrides.studioFindById ?? jest.fn().mockResolvedValue(mockStudio),
    availabilityFindByStudio:
      overrides.availabilityFindByStudio ?? jest.fn().mockResolvedValue(null),
    appointmentFindByStudioAndDate:
      overrides.appointmentFindByStudioAndDate ?? jest.fn().mockResolvedValue([]),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      GetAvailableBlocksUseCase,
      {
        provide: STUDIO_REPOSITORY,
        useValue: { findById: mocks.studioFindById },
      },
      {
        provide: STUDIO_AVAILABILITY_REPOSITORY,
        useValue: { findByStudio: mocks.availabilityFindByStudio },
      },
      {
        provide: APPOINTMENT_REPOSITORY,
        useValue: { findByStudioAndDate: mocks.appointmentFindByStudioAndDate },
      },
    ],
  }).compile();

  return { useCase: module.get(GetAvailableBlocksUseCase), mocks };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('GetAvailableBlocksUseCase', () => {
  afterEach(() => jest.clearAllMocks());

  // ─── Estudio no existe ─────────────────────────────────────────────────────

  describe('Estudio no existe → 404', () => {
    it('lanza StudioNotFoundException cuando el estudio no existe', async () => {
      const { useCase } = await buildUseCase({
        studioFindById: jest.fn().mockResolvedValue(null),
      });

      await expect(
        useCase.execute({ studioId: 'studio-1', date: MONDAY_DATE }),
      ).rejects.toBeInstanceOf(StudioNotFoundException);
    });
  });

  // ─── Escenario 2.1: Día habilitado sin appointments ───────────────────────

  describe('2.1 — Día habilitado sin appointments → 3 bloques todos available', () => {
    it('retorna 3 bloques de 60 min entre 10:00 y 13:00, todos available: true', async () => {
      const { useCase } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(
          buildAvailability({ monday: { enabled: true, openTime: '10:00', closeTime: '13:00' } }, 60),
        ),
        appointmentFindByStudioAndDate: jest.fn().mockResolvedValue([]),
      });

      const result = await useCase.execute({ studioId: 'studio-1', date: MONDAY_DATE });

      expect(result.blocks).toHaveLength(3);
      expect(result.blocks[0]).toEqual({ startTime: '10:00', endTime: '11:00', available: true });
      expect(result.blocks[1]).toEqual({ startTime: '11:00', endTime: '12:00', available: true });
      expect(result.blocks[2]).toEqual({ startTime: '12:00', endTime: '13:00', available: true });
      expect(result.dayOfWeek).toBe('monday');
      expect(result.defaultBlockMin).toBe(60);
    });
  });

  // ─── Escenario 2.2: Appointment que ocupa bloques ─────────────────────────

  describe('2.2 — Appointment confirmado solapa bloques', () => {
    it('marca el bloque solapado como available: false', async () => {
      // wednesday, 10:00-14:00, blockMin=90
      // bloques: [10:00-11:30], [11:30-13:00]
      // appointment 11:30, dur=120 → [11:30-13:30] solapa con [11:30-13:00] → false
      const { useCase } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(
          buildAvailability({ wednesday: { enabled: true, openTime: '10:00', closeTime: '14:00' } }, 90),
        ),
        appointmentFindByStudioAndDate: jest.fn().mockResolvedValue([
          buildAppointment(`${WEDNESDAY_DATE}T11:30:00.000Z`, 120, 'confirmed'),
        ]),
      });

      const result = await useCase.execute({ studioId: 'studio-1', date: WEDNESDAY_DATE });

      expect(result.blocks).toHaveLength(2);
      expect(result.blocks[0]).toEqual({ startTime: '10:00', endTime: '11:30', available: true });
      expect(result.blocks[1]).toEqual({ startTime: '11:30', endTime: '13:00', available: false });
    });
  });

  // ─── Escenario 2.3: Día no habilitado ─────────────────────────────────────

  describe('2.3 — Día no habilitado → blocks vacíos', () => {
    it('retorna blocks vacíos cuando el día no está habilitado', async () => {
      const { useCase } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(
          buildAvailability({ saturday: { enabled: false, openTime: '10:00', closeTime: '14:00' } }, 90),
        ),
        appointmentFindByStudioAndDate: jest.fn().mockResolvedValue([]),
      });

      const result = await useCase.execute({ studioId: 'studio-1', date: SATURDAY_DATE });

      expect(result.blocks).toHaveLength(0);
      expect(result.dayOfWeek).toBe('saturday');
      expect(result.defaultBlockMin).toBe(90);
    });
  });

  // ─── Escenario 2.4: Sin config de disponibilidad ──────────────────────────

  describe('2.4 — Sin configuración → blocks vacíos, defaultBlockMin null', () => {
    it('retorna blocks vacíos y defaultBlockMin null cuando no hay configuración', async () => {
      const { useCase } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(null),
      });

      const result = await useCase.execute({ studioId: 'studio-1', date: MONDAY_DATE });

      expect(result.blocks).toHaveLength(0);
      expect(result.defaultBlockMin).toBeNull();
      expect(result.dayOfWeek).toBe('monday');
    });

    it('no lanza excepción cuando no hay configuración', async () => {
      const { useCase } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(null),
      });

      await expect(
        useCase.execute({ studioId: 'studio-1', date: MONDAY_DATE }),
      ).resolves.toBeDefined();
    });
  });

  // ─── Escenario 2.5: Bloque al límite de cierre no cabe ────────────────────

  describe('2.5 — Bloque al límite de cierre no cabe completo → excluido', () => {
    it('excluye el bloque [11:00-12:00] cuando closeTime es 11:30', async () => {
      // openTime=10:00, closeTime=11:30, blockMin=60
      // bloque [10:00-11:00]: endTime=660 <= closeTime=690 ✓ incluido
      // bloque [11:00-12:00]: endTime=720 > closeTime=690 ✗ excluido
      const { useCase } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(
          buildAvailability({ monday: { enabled: true, openTime: '10:00', closeTime: '11:30' } }, 60),
        ),
        appointmentFindByStudioAndDate: jest.fn().mockResolvedValue([]),
      });

      const result = await useCase.execute({ studioId: 'studio-1', date: MONDAY_DATE });

      expect(result.blocks).toHaveLength(1);
      expect(result.blocks[0]).toEqual({ startTime: '10:00', endTime: '11:00', available: true });
    });
  });

  // ─── Escenario 2.6: Appointment cancelado no bloquea ──────────────────────

  describe('2.6 — Appointment cancelado no bloquea bloques', () => {
    it('mantiene available: true cuando el appointment está cancelado', async () => {
      const { useCase } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(
          buildAvailability({ monday: { enabled: true, openTime: '10:00', closeTime: '13:00' } }, 60),
        ),
        appointmentFindByStudioAndDate: jest.fn().mockResolvedValue([
          buildAppointment(`${MONDAY_DATE}T10:00:00.000Z`, 60, 'cancelled'),
        ]),
      });

      const result = await useCase.execute({ studioId: 'studio-1', date: MONDAY_DATE });

      expect(result.blocks).toHaveLength(3);
      expect(result.blocks.every((b) => b.available)).toBe(true);
    });
  });
});

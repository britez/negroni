import { Test, TestingModule } from '@nestjs/testing';
import {
  GetStudioAvailabilityUseCase,
  GetStudioAvailabilityInput,
} from './get-studio-availability.use-case';
import { STUDIO_REPOSITORY } from '@/domain/studios/studio.repository.port';
import { STUDIO_AVAILABILITY_REPOSITORY } from '@/domain/studios/studio-availability.repository.port';
import { Studio } from '@/domain/studios/studio.entity';
import { StudioAvailability, DayOfWeek, DaySchedule } from '@/domain/studios/studio-availability.entity';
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

const buildSchedule = (): Record<DayOfWeek, DaySchedule> => ({
  monday:    { enabled: true,  openTime: '10:00', closeTime: '20:00' },
  tuesday:   { enabled: true,  openTime: '10:00', closeTime: '20:00' },
  wednesday: { enabled: true,  openTime: '10:00', closeTime: '20:00' },
  thursday:  { enabled: true,  openTime: '10:00', closeTime: '20:00' },
  friday:    { enabled: true,  openTime: '10:00', closeTime: '20:00' },
  saturday:  { enabled: false, openTime: '10:00', closeTime: '14:00' },
  sunday:    { enabled: false, openTime: '10:00', closeTime: '14:00' },
});

const mockAvailability = new StudioAvailability(
  'avail-1',
  'studio-1',
  buildSchedule(),
  90,
  NOW,
  NOW,
);

const BASE_INPUT: GetStudioAvailabilityInput = { studioId: 'studio-1' };

// ─── Factory ──────────────────────────────────────────────────────────────────

interface ModuleOverrides {
  studioFindById?: jest.Mock;
  availabilityFindByStudio?: jest.Mock;
}

async function buildUseCase(overrides: ModuleOverrides = {}): Promise<{
  useCase: GetStudioAvailabilityUseCase;
  mocks: Required<ModuleOverrides>;
}> {
  const mocks: Required<ModuleOverrides> = {
    studioFindById:
      overrides.studioFindById ?? jest.fn().mockResolvedValue(mockStudio),
    availabilityFindByStudio:
      overrides.availabilityFindByStudio ?? jest.fn().mockResolvedValue(mockAvailability),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      GetStudioAvailabilityUseCase,
      {
        provide: STUDIO_REPOSITORY,
        useValue: { findById: mocks.studioFindById },
      },
      {
        provide: STUDIO_AVAILABILITY_REPOSITORY,
        useValue: { findByStudio: mocks.availabilityFindByStudio },
      },
    ],
  }).compile();

  return { useCase: module.get(GetStudioAvailabilityUseCase), mocks };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('GetStudioAvailabilityUseCase', () => {
  afterEach(() => jest.clearAllMocks());

  // ─── Escenario 3.1: Estudio con configuración ─────────────────────────────

  describe('3.1 — Estudio con configuración → retorna entidad', () => {
    it('retorna la configuración de disponibilidad cuando existe', async () => {
      const { useCase } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(mockAvailability),
      });

      const result = await useCase.execute(BASE_INPUT);

      expect(result).toBeInstanceOf(StudioAvailability);
      expect(result?.id).toBe('avail-1');
      expect(result?.studioId).toBe('studio-1');
    });
  });

  // ─── Escenario 3.2: Estudio sin configuración ─────────────────────────────

  describe('3.2 — Estudio sin configuración → retorna null, sin excepción', () => {
    it('retorna null cuando no existe configuración', async () => {
      const { useCase } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(null),
      });

      const result = await useCase.execute(BASE_INPUT);

      expect(result).toBeNull();
    });

    it('no lanza excepción cuando no hay configuración', async () => {
      const { useCase } = await buildUseCase({
        availabilityFindByStudio: jest.fn().mockResolvedValue(null),
      });

      await expect(useCase.execute(BASE_INPUT)).resolves.toBeNull();
    });
  });

  // ─── Escenario 3.3: Estudio no existe → 404 ───────────────────────────────

  describe('3.3 — Estudio no existe → 404', () => {
    it('lanza StudioNotFoundException cuando el studioId no existe', async () => {
      const { useCase } = await buildUseCase({
        studioFindById: jest.fn().mockResolvedValue(null),
      });

      await expect(useCase.execute(BASE_INPUT)).rejects.toBeInstanceOf(
        StudioNotFoundException,
      );
    });

    it('no consulta availabilityRepo cuando el estudio no existe', async () => {
      const { useCase, mocks } = await buildUseCase({
        studioFindById: jest.fn().mockResolvedValue(null),
      });

      await useCase.execute(BASE_INPUT).catch(() => undefined);

      expect(mocks.availabilityFindByStudio).not.toHaveBeenCalled();
    });
  });
});

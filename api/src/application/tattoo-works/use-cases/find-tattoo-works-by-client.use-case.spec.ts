import { Test, TestingModule } from '@nestjs/testing';
import {
  FindTattooWorksByClientUseCase,
  FindTattooWorksByClientInput,
} from './find-tattoo-works-by-client.use-case';
import { TATTOO_WORK_REPOSITORY } from '@/domain/tattoo-works/tattoo-work.repository.port';
import { TattooWork } from '@/domain/tattoo-works/tattoo-work.entity';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const NOW = new Date('2026-01-01T00:00:00Z');

const STUDIO_ID = 'studio-1';
const CLIENT_ID = 'client-1';
const CREATOR_USER_ID = 'user-founder-1';

function makeWork(id: string, overrides: Partial<TattooWork> = {}): TattooWork {
  return new TattooWork(
    id,
    overrides.studioId ?? STUDIO_ID,
    overrides.clientId ?? CLIENT_ID,
    overrides.artistId,
    overrides.description ?? 'Manga sleeve con dragón japonés',
    overrides.bodyArea,
    overrides.style,
    overrides.estimatedSessions,
    overrides.estimatedBudget,
    overrides.notes,
    overrides.status ?? 'draft',
    overrides.createdByUserId ?? CREATOR_USER_ID,
    NOW,
    NOW,
  );
}

const BASE_INPUT: FindTattooWorksByClientInput = {
  studioId: STUDIO_ID,
  clientId: CLIENT_ID,
};

// ─── Factory ─────────────────────────────────────────────────────────────────

interface ModuleOverrides {
  findByClient?: jest.Mock;
}

async function buildUseCase(overrides: ModuleOverrides = {}): Promise<{
  useCase: FindTattooWorksByClientUseCase;
  mocks: Required<ModuleOverrides>;
}> {
  const mocks: Required<ModuleOverrides> = {
    findByClient: overrides.findByClient ?? jest.fn().mockResolvedValue([]),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      FindTattooWorksByClientUseCase,
      {
        provide: TATTOO_WORK_REPOSITORY,
        useValue: { findByClient: mocks.findByClient },
      },
    ],
  }).compile();

  return { useCase: module.get(FindTattooWorksByClientUseCase), mocks };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('FindTattooWorksByClientUseCase', () => {
  afterEach(() => jest.clearAllMocks());

  // ─── TC-F-1: cliente con obras → retorna array con studioId/clientId correctos

  describe('TC-F-1: cliente con obras', () => {
    it('retorna el array de works con studioId y clientId correctos', async () => {
      const works = [makeWork('work-1'), makeWork('work-2')];
      const { useCase } = await buildUseCase({
        findByClient: jest.fn().mockResolvedValue(works),
      });

      const result = await useCase.execute(BASE_INPUT);

      expect(result).toHaveLength(2);
      expect(result[0].studioId).toBe(STUDIO_ID);
      expect(result[0].clientId).toBe(CLIENT_ID);
      expect(result[1].studioId).toBe(STUDIO_ID);
      expect(result[1].clientId).toBe(CLIENT_ID);
    });
  });

  // ─── TC-F-2: cliente sin obras → retorna array vacío

  describe('TC-F-2: cliente sin obras', () => {
    it('retorna un array vacío cuando el cliente no tiene works', async () => {
      const { useCase } = await buildUseCase({
        findByClient: jest.fn().mockResolvedValue([]),
      });

      const result = await useCase.execute(BASE_INPUT);

      expect(result).toEqual([]);
    });
  });

  // ─── TC-F-3: delega a repository con parámetros correctos

  describe('TC-F-3: delegación al repository', () => {
    it('llama a tattooWorkRepository.findByClient con clientId y studioId correctos', async () => {
      const { useCase, mocks } = await buildUseCase();

      await useCase.execute(BASE_INPUT);

      expect(mocks.findByClient).toHaveBeenCalledTimes(1);
      expect(mocks.findByClient).toHaveBeenCalledWith(CLIENT_ID, STUDIO_ID);
    });
  });
});

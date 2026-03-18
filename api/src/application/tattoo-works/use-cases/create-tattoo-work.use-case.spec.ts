import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import {
  CreateTattooWorkUseCase,
  CreateTattooWorkInput,
} from './create-tattoo-work.use-case';
import { TATTOO_WORK_REPOSITORY } from '@/domain/tattoo-works/tattoo-work.repository.port';
import { CLIENT_REPOSITORY } from '@/domain/clients/client.repository.port';
import { ARTIST_PROFILE_REPOSITORY } from '@/domain/artists/artist-profile.repository.port';
import { TattooWork } from '@/domain/tattoo-works/tattoo-work.entity';
import { Client } from '@/domain/clients/client.entity';
import { ArtistProfile } from '@/domain/artists/artist-profile.entity';
import { ClientNotFoundException } from '@/domain/clients/client.exceptions';
import { ArtistProfileNotFoundException } from '@/domain/artists/artist-profile.exceptions';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const NOW = new Date('2026-01-01T00:00:00Z');

const STUDIO_ID = 'studio-1';
const CLIENT_ID = 'client-1';
const ARTIST_PROFILE_ID = 'artist-profile-1';
const CREATOR_USER_ID = 'user-founder-1';
const ARTIST_USER_ID = 'user-artist-1';

const mockClient = new Client(
  CLIENT_ID,
  STUDIO_ID,
  'Valentina Gómez',
  undefined,
  undefined,
  undefined,
  [],
  undefined,
  CREATOR_USER_ID,
  NOW,
  NOW,
);

const mockArtistProfile = new ArtistProfile(
  ARTIST_PROFILE_ID,
  ARTIST_USER_ID,
  STUDIO_ID,
  undefined,
  [],
  undefined,
  true,
  NOW,
  NOW,
);

const BASE_INPUT: CreateTattooWorkInput = {
  studioId: STUDIO_ID,
  clientId: CLIENT_ID,
  description: 'Manga sleeve con dragón japonés',
  createdByUserId: CREATOR_USER_ID,
};

// ─── Factory ─────────────────────────────────────────────────────────────────

interface ModuleOverrides {
  tattooWorkSave?: jest.Mock;
  clientFindById?: jest.Mock;
  artistFindById?: jest.Mock;
  artistFindByUserId?: jest.Mock;
}

async function buildUseCase(overrides: ModuleOverrides = {}): Promise<{
  useCase: CreateTattooWorkUseCase;
  mocks: Required<ModuleOverrides>;
}> {
  const savedWork = (input: Partial<TattooWork>) =>
    new TattooWork(
      'work-uuid',
      input.studioId ?? STUDIO_ID,
      input.clientId ?? CLIENT_ID,
      input.artistId,
      input.description ?? 'Manga sleeve',
      input.bodyArea,
      input.style,
      input.estimatedSessions,
      input.estimatedBudget,
      input.notes,
      input.status ?? 'draft',
      input.createdByUserId ?? CREATOR_USER_ID,
      NOW,
      NOW,
    );

  const mocks: Required<ModuleOverrides> = {
    tattooWorkSave:
      overrides.tattooWorkSave ??
      jest.fn().mockImplementation((w: TattooWork) => Promise.resolve(savedWork(w))),
    clientFindById:
      overrides.clientFindById ?? jest.fn().mockResolvedValue(mockClient),
    artistFindById:
      overrides.artistFindById ?? jest.fn().mockResolvedValue(null),
    artistFindByUserId:
      overrides.artistFindByUserId ?? jest.fn().mockResolvedValue(null),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      CreateTattooWorkUseCase,
      {
        provide: TATTOO_WORK_REPOSITORY,
        useValue: { save: mocks.tattooWorkSave },
      },
      {
        provide: CLIENT_REPOSITORY,
        useValue: { findById: mocks.clientFindById },
      },
      {
        provide: ARTIST_PROFILE_REPOSITORY,
        useValue: {
          findById: mocks.artistFindById,
          findByUserId: mocks.artistFindByUserId,
        },
      },
    ],
  }).compile();

  return { useCase: module.get(CreateTattooWorkUseCase), mocks };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('CreateTattooWorkUseCase', () => {
  afterEach(() => jest.clearAllMocks());

  // ─── TC-1: deal con solo description → status draft ───────────────────────

  describe('TC-1: deal mínimo (solo description)', () => {
    it('crea el work con status draft cuando no se pasa artistId', async () => {
      const { useCase, mocks } = await buildUseCase();
      const result = await useCase.execute(BASE_INPUT);

      expect(result.status).toBe('draft');
      expect(mocks.tattooWorkSave).toHaveBeenCalledTimes(1);
    });

    it('persiste studioId y clientId correctamente', async () => {
      const { useCase, mocks } = await buildUseCase();
      await useCase.execute(BASE_INPUT);

      const saved: TattooWork = mocks.tattooWorkSave.mock.calls[0][0];
      expect(saved.studioId).toBe(STUDIO_ID);
      expect(saved.clientId).toBe(CLIENT_ID);
    });

    it('no asigna artistId cuando el creador no tiene perfil de artista', async () => {
      const { useCase } = await buildUseCase({
        artistFindByUserId: jest.fn().mockResolvedValue(null),
      });
      const result = await useCase.execute(BASE_INPUT);

      expect(result.artistId).toBeUndefined();
    });
  });

  // ─── TC-2: deal con artistId válido → asignado correctamente ──────────────

  describe('TC-2: artistId explícito válido', () => {
    it('asigna el artistId cuando el perfil existe y pertenece al estudio', async () => {
      const { useCase, mocks } = await buildUseCase({
        artistFindById: jest.fn().mockResolvedValue(mockArtistProfile),
      });

      const result = await useCase.execute({
        ...BASE_INPUT,
        artistId: ARTIST_PROFILE_ID,
      });

      expect(result.artistId).toBe(ARTIST_PROFILE_ID);
      expect(mocks.artistFindById).toHaveBeenCalledWith(ARTIST_PROFILE_ID);
    });

    it('no llama findByUserId cuando se pasa artistId explícito', async () => {
      const { useCase, mocks } = await buildUseCase({
        artistFindById: jest.fn().mockResolvedValue(mockArtistProfile),
      });

      await useCase.execute({ ...BASE_INPUT, artistId: ARTIST_PROFILE_ID });

      expect(mocks.artistFindByUserId).not.toHaveBeenCalled();
    });
  });

  // ─── TC-3: creador es artista sin artistId → auto-asignación ──────────────

  describe('TC-3: creador es artista → auto-asignación', () => {
    const artistCreatorProfile = new ArtistProfile(
      ARTIST_PROFILE_ID,
      CREATOR_USER_ID,
      STUDIO_ID,
      undefined,
      [],
      undefined,
      true,
      NOW,
      NOW,
    );

    it('auto-asigna artistId cuando el creador tiene perfil de artista en el estudio', async () => {
      const { useCase } = await buildUseCase({
        artistFindByUserId: jest.fn().mockResolvedValue(artistCreatorProfile),
      });

      const result = await useCase.execute(BASE_INPUT);

      expect(result.artistId).toBe(ARTIST_PROFILE_ID);
    });

    it('no auto-asigna si el perfil del creador pertenece a otro estudio', async () => {
      const profileOtherStudio = new ArtistProfile(
        ARTIST_PROFILE_ID,
        CREATOR_USER_ID,
        'studio-other',
        undefined,
        [],
        undefined,
        true,
        NOW,
        NOW,
      );
      const { useCase } = await buildUseCase({
        artistFindByUserId: jest.fn().mockResolvedValue(profileOtherStudio),
      });

      const result = await useCase.execute(BASE_INPUT);

      expect(result.artistId).toBeUndefined();
    });
  });

  // ─── TC-4: clientId de otro estudio → ClientNotFoundException ─────────────

  describe('TC-4: clientId no pertenece al estudio', () => {
    it('lanza ClientNotFoundException cuando el cliente pertenece a otro estudio', async () => {
      const clientOtherStudio = new Client(
        CLIENT_ID,
        'studio-other',
        'Otro Cliente',
        undefined,
        undefined,
        undefined,
        [],
        undefined,
        CREATOR_USER_ID,
        NOW,
        NOW,
      );
      const { useCase } = await buildUseCase({
        clientFindById: jest.fn().mockResolvedValue(clientOtherStudio),
      });

      await expect(useCase.execute(BASE_INPUT)).rejects.toBeInstanceOf(
        ClientNotFoundException,
      );
    });

    it('lanza ClientNotFoundException cuando el cliente no existe', async () => {
      const { useCase } = await buildUseCase({
        clientFindById: jest.fn().mockResolvedValue(null),
      });

      await expect(useCase.execute(BASE_INPUT)).rejects.toBeInstanceOf(
        ClientNotFoundException,
      );
    });

    it('el error es un NotFoundException (404)', async () => {
      const { useCase } = await buildUseCase({
        clientFindById: jest.fn().mockResolvedValue(null),
      });

      await expect(useCase.execute(BASE_INPUT)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('no guarda el work cuando el cliente no pertenece al estudio', async () => {
      const { useCase, mocks } = await buildUseCase({
        clientFindById: jest.fn().mockResolvedValue(null),
      });

      await useCase.execute(BASE_INPUT).catch(() => undefined);

      expect(mocks.tattooWorkSave).not.toHaveBeenCalled();
    });
  });

  // ─── TC-5: artistId sin membresía activa → ArtistProfileNotFoundException ──

  describe('TC-5: artistId sin perfil válido en el estudio', () => {
    it('lanza ArtistProfileNotFoundException cuando el perfil no existe', async () => {
      const { useCase } = await buildUseCase({
        artistFindById: jest.fn().mockResolvedValue(null),
      });

      await expect(
        useCase.execute({ ...BASE_INPUT, artistId: 'unknown-artist' }),
      ).rejects.toBeInstanceOf(ArtistProfileNotFoundException);
    });

    it('lanza ArtistProfileNotFoundException cuando el perfil pertenece a otro estudio', async () => {
      const profileOtherStudio = new ArtistProfile(
        ARTIST_PROFILE_ID,
        ARTIST_USER_ID,
        'studio-other',
        undefined,
        [],
        undefined,
        true,
        NOW,
        NOW,
      );
      const { useCase } = await buildUseCase({
        artistFindById: jest.fn().mockResolvedValue(profileOtherStudio),
      });

      await expect(
        useCase.execute({ ...BASE_INPUT, artistId: ARTIST_PROFILE_ID }),
      ).rejects.toBeInstanceOf(ArtistProfileNotFoundException);
    });

    it('el error es un NotFoundException (404)', async () => {
      const { useCase } = await buildUseCase({
        artistFindById: jest.fn().mockResolvedValue(null),
      });

      await expect(
        useCase.execute({ ...BASE_INPUT, artistId: 'unknown-artist' }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('no guarda el work cuando artistId es inválido', async () => {
      const { useCase, mocks } = await buildUseCase({
        artistFindById: jest.fn().mockResolvedValue(null),
      });

      await useCase
        .execute({ ...BASE_INPUT, artistId: 'unknown-artist' })
        .catch(() => undefined);

      expect(mocks.tattooWorkSave).not.toHaveBeenCalled();
    });
  });
});

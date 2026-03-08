import { Test, TestingModule } from '@nestjs/testing';
import {
  FindClientsByStudioUseCase,
  FindClientsByStudioInput,
} from './find-clients-by-studio.use-case';
import { CLIENT_REPOSITORY } from '@/domain/clients/client.repository.port';
import { Client } from '@/domain/clients/client.entity';
import { StudioRole } from '@/common/enums/studio-role.enum';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const NOW = new Date('2026-01-01T00:00:00Z');

const FOUNDER_ID = 'founder-1';
const ARTIST_ID = 'artist-1';
const OTHER_ARTIST_ID = 'artist-2';
const STUDIO_ID = 'studio-1';

function makeClient(
  id: string,
  createdByUserId: string,
  email?: string,
): Client {
  return new Client(
    id,
    STUDIO_ID,
    `Client ${id}`,
    email,
    undefined,
    undefined,
    [],
    undefined,
    createdByUserId,
    NOW,
    NOW,
  );
}

// Tres clientes: 2 del artista, 1 del founder
const clientByArtist1 = makeClient('client-1', ARTIST_ID);
const clientByArtist2 = makeClient('client-2', ARTIST_ID);
const clientByFounder = makeClient('client-3', FOUNDER_ID);

const ALL_CLIENTS = [clientByArtist1, clientByArtist2, clientByFounder];

// ─── Factory ─────────────────────────────────────────────────────────────────

async function buildUseCase(clients: Client[] = ALL_CLIENTS): Promise<{
  useCase: FindClientsByStudioUseCase;
  findByStudio: jest.Mock;
}> {
  const findByStudio = jest.fn().mockResolvedValue(clients);

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      FindClientsByStudioUseCase,
      {
        provide: CLIENT_REPOSITORY,
        useValue: { findByStudio },
      },
    ],
  }).compile();

  return { useCase: module.get(FindClientsByStudioUseCase), findByStudio };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('FindClientsByStudioUseCase', () => {
  afterEach(() => jest.clearAllMocks());

  const founderInput: FindClientsByStudioInput = {
    studioId: STUDIO_ID,
    requesterId: FOUNDER_ID,
    requesterRole: StudioRole.FOUNDER,
  };

  const artistInput: FindClientsByStudioInput = {
    studioId: STUDIO_ID,
    requesterId: ARTIST_ID,
    requesterRole: StudioRole.ARTIST,
  };

  // ─── TC-1: founder ────────────────────────────────────────────────────────

  describe('TC-1: founder ve todos los clientes', () => {
    it('devuelve todos los clientes del estudio', async () => {
      const { useCase } = await buildUseCase();
      const result = await useCase.execute(founderInput);

      expect(result).toHaveLength(3);
    });

    it('incluye clientes creados por artistas y por el founder mismo', async () => {
      const { useCase } = await buildUseCase();
      const result = await useCase.execute(founderInput);

      const ids = result.map((c) => c.id);
      expect(ids).toContain('client-1'); // artista
      expect(ids).toContain('client-2'); // artista
      expect(ids).toContain('client-3'); // founder
    });

    it('llama a findByStudio con el studioId correcto', async () => {
      const { useCase, findByStudio } = await buildUseCase();
      await useCase.execute(founderInput);

      expect(findByStudio).toHaveBeenCalledWith(STUDIO_ID);
    });
  });

  // ─── TC-2: artista ────────────────────────────────────────────────────────

  describe('TC-2: artista solo ve sus propios clientes', () => {
    it('devuelve solo los clientes creados por el artista que hace la consulta', async () => {
      const { useCase } = await buildUseCase();
      const result = await useCase.execute(artistInput);

      expect(result).toHaveLength(2);
      result.forEach((c) => expect(c.createdByUserId).toBe(ARTIST_ID));
    });

    it('no incluye clientes creados por otros miembros del estudio', async () => {
      const { useCase } = await buildUseCase();
      const result = await useCase.execute(artistInput);

      const ids = result.map((c) => c.id);
      expect(ids).not.toContain('client-3'); // fue creado por el founder
    });

    it('devuelve lista vacía si el artista no creó ningún cliente', async () => {
      const { useCase } = await buildUseCase();
      const result = await useCase.execute({
        studioId: STUDIO_ID,
        requesterId: OTHER_ARTIST_ID,
        requesterRole: StudioRole.ARTIST,
      });

      expect(result).toHaveLength(0);
    });
  });

  // ─── TC-3: estudio vacío ──────────────────────────────────────────────────

  describe('TC-3: estudio sin clientes', () => {
    it('devuelve lista vacía para founder cuando no hay clientes', async () => {
      const { useCase } = await buildUseCase([]);
      const result = await useCase.execute(founderInput);

      expect(result).toEqual([]);
    });

    it('devuelve lista vacía para artista cuando no hay clientes', async () => {
      const { useCase } = await buildUseCase([]);
      const result = await useCase.execute(artistInput);

      expect(result).toEqual([]);
    });
  });
});

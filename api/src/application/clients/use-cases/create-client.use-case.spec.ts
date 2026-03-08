import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { CreateClientUseCase, CreateClientInput } from './create-client.use-case';
import { CLIENT_REPOSITORY } from '@/domain/clients/client.repository.port';
import { USER_REPOSITORY } from '@/domain/users/user.repository.port';
import { Client } from '@/domain/clients/client.entity';
import { User } from '@/domain/users/user.entity';
import { ClientEmailConflictException } from '@/domain/clients/client.exceptions';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const NOW = new Date('2026-01-01T00:00:00Z');

const mockNegroniUser = new User(
  'user-negroni-1',
  'vale@gmail.com',
  '$2b$10$hash',
  'Valentina Gómez',
  NOW,
  NOW,
);

const BASE_INPUT: CreateClientInput = {
  studioId: 'studio-1',
  createdByUserId: 'founder-1',
  fullName: 'Valentina Gómez',
};

// ─── Factory ─────────────────────────────────────────────────────────────────

interface ModuleOverrides {
  clientFindByEmailAndStudio?: jest.Mock;
  clientSave?: jest.Mock;
  userFindByEmail?: jest.Mock;
}

async function buildUseCase(overrides: ModuleOverrides = {}): Promise<{
  useCase: CreateClientUseCase;
  mocks: Required<ModuleOverrides>;
}> {
  const savedClient = (input: Partial<Client>) =>
    new Client(
      'client-uuid',
      input.studioId ?? 'studio-1',
      input.fullName ?? 'Valentina Gómez',
      input.email,
      input.phone,
      input.medicalNotes,
      input.tags ?? [],
      input.linkedUserId,
      input.createdByUserId ?? 'founder-1',
      NOW,
      NOW,
    );

  const mocks: Required<ModuleOverrides> = {
    clientFindByEmailAndStudio:
      overrides.clientFindByEmailAndStudio ?? jest.fn().mockResolvedValue(null),
    clientSave:
      overrides.clientSave ??
      jest.fn().mockImplementation((c: Client) => Promise.resolve(savedClient(c))),
    userFindByEmail: overrides.userFindByEmail ?? jest.fn().mockResolvedValue(null),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      CreateClientUseCase,
      {
        provide: CLIENT_REPOSITORY,
        useValue: {
          findByEmailAndStudio: mocks.clientFindByEmailAndStudio,
          save: mocks.clientSave,
        },
      },
      {
        provide: USER_REPOSITORY,
        useValue: { findByEmail: mocks.userFindByEmail },
      },
    ],
  }).compile();

  return { useCase: module.get(CreateClientUseCase), mocks };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('CreateClientUseCase', () => {
  afterEach(() => jest.clearAllMocks());

  // ─── TC-1: cliente anónimo (sin email) ────────────────────────────────────

  describe('TC-1: cliente anónimo (solo nombre)', () => {
    it('crea el cliente sin linkedUserId cuando no hay email', async () => {
      const { useCase, mocks } = await buildUseCase();
      const result = await useCase.execute(BASE_INPUT);

      expect(result.email).toBeUndefined();
      expect(result.linkedUserId).toBeUndefined();
      expect(mocks.clientSave).toHaveBeenCalledTimes(1);
    });

    it('no consulta el repositorio de usuarios cuando no hay email', async () => {
      const { useCase, mocks } = await buildUseCase();
      await useCase.execute(BASE_INPUT);

      expect(mocks.userFindByEmail).not.toHaveBeenCalled();
      expect(mocks.clientFindByEmailAndStudio).not.toHaveBeenCalled();
    });

    it('guarda el createdByUserId correctamente', async () => {
      const { useCase, mocks } = await buildUseCase();
      await useCase.execute(BASE_INPUT);

      const saved: Client = mocks.clientSave.mock.calls[0][0];
      expect(saved.createdByUserId).toBe(BASE_INPUT.createdByUserId);
    });

    it('guarda el studioId correctamente', async () => {
      const { useCase, mocks } = await buildUseCase();
      await useCase.execute(BASE_INPUT);

      const saved: Client = mocks.clientSave.mock.calls[0][0];
      expect(saved.studioId).toBe(BASE_INPUT.studioId);
    });
  });

  // ─── TC-2: vinculación automática ─────────────────────────────────────────

  describe('TC-2: email coincide con usuario Negroni → linkedUserId poblado', () => {
    it('popula linkedUserId cuando el email coincide con un usuario Negroni', async () => {
      const { useCase, mocks } = await buildUseCase({
        userFindByEmail: jest.fn().mockResolvedValue(mockNegroniUser),
      });

      const result = await useCase.execute({ ...BASE_INPUT, email: 'vale@gmail.com' });

      expect(result.linkedUserId).toBe(mockNegroniUser.id);
      expect(mocks.userFindByEmail).toHaveBeenCalledWith('vale@gmail.com');
    });

    it('crea el cliente normalmente aunque no encuentre usuario Negroni por email', async () => {
      const { useCase, mocks } = await buildUseCase({
        userFindByEmail: jest.fn().mockResolvedValue(null),
      });

      const result = await useCase.execute({ ...BASE_INPUT, email: 'noregistrado@gmail.com' });

      expect(result.linkedUserId).toBeUndefined();
      expect(mocks.clientSave).toHaveBeenCalledTimes(1);
    });
  });

  // ─── TC-3: email duplicado en el estudio ──────────────────────────────────

  describe('TC-3: email duplicado en el mismo estudio → 409', () => {
    const existingClient = new Client(
      'other-client',
      'studio-1',
      'Otro Cliente',
      'vale@gmail.com',
      undefined,
      undefined,
      [],
      undefined,
      'founder-1',
      NOW,
      NOW,
    );

    it('lanza ClientEmailConflictException cuando el email ya existe en el estudio', async () => {
      const { useCase } = await buildUseCase({
        clientFindByEmailAndStudio: jest.fn().mockResolvedValue(existingClient),
      });

      await expect(
        useCase.execute({ ...BASE_INPUT, email: 'vale@gmail.com' }),
      ).rejects.toBeInstanceOf(ClientEmailConflictException);
    });

    it('el error es un ConflictException (409)', async () => {
      const { useCase } = await buildUseCase({
        clientFindByEmailAndStudio: jest.fn().mockResolvedValue(existingClient),
      });

      await expect(
        useCase.execute({ ...BASE_INPUT, email: 'vale@gmail.com' }),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('incluye error: CLIENT_EMAIL_CONFLICT en el response', async () => {
      const { useCase } = await buildUseCase({
        clientFindByEmailAndStudio: jest.fn().mockResolvedValue(existingClient),
      });

      const err = await useCase
        .execute({ ...BASE_INPUT, email: 'vale@gmail.com' })
        .catch((e: ClientEmailConflictException) => e);

      expect((err as ClientEmailConflictException).getResponse()).toMatchObject({
        error: 'CLIENT_EMAIL_CONFLICT',
        email: 'vale@gmail.com',
        message: expect.stringContaining('vale@gmail.com'),
      });
    });

    it('no guarda el cliente ni consulta USER_REPOSITORY cuando hay conflicto', async () => {
      const { useCase, mocks } = await buildUseCase({
        clientFindByEmailAndStudio: jest.fn().mockResolvedValue(existingClient),
      });

      await useCase
        .execute({ ...BASE_INPUT, email: 'vale@gmail.com' })
        .catch(() => undefined);

      expect(mocks.clientSave).not.toHaveBeenCalled();
      expect(mocks.userFindByEmail).not.toHaveBeenCalled();
    });
  });

  // ─── TC-4: mismo email en distinto estudio es válido ──────────────────────

  describe('TC-4: mismo email en distinto estudio es válido', () => {
    it('permite crear cliente con el mismo email en un estudio diferente', async () => {
      const { useCase, mocks } = await buildUseCase({
        // findByEmailAndStudio retorna null → no hay conflicto en este estudio
        clientFindByEmailAndStudio: jest.fn().mockResolvedValue(null),
      });

      const result = await useCase.execute({
        ...BASE_INPUT,
        studioId: 'studio-2',
        email: 'vale@gmail.com',
      });

      expect(result).toBeDefined();
      expect(mocks.clientSave).toHaveBeenCalledTimes(1);
    });
  });
});

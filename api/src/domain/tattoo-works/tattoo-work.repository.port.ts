import { TattooWork } from './tattoo-work.entity';

export const TATTOO_WORK_REPOSITORY = Symbol('ITattooWorkRepository');

export interface ITattooWorkRepository {
  save(work: TattooWork): Promise<TattooWork>;
  findByClient(clientId: string, studioId: string): Promise<TattooWork[]>;
  findById(id: string): Promise<TattooWork | null>;
}

import { DomainEntity } from '@/common/domain';

export type TattooWorkStatus =
  | 'draft'
  | 'quoted'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type TattooStyle =
  | 'blackwork'
  | 'realismo'
  | 'japones'
  | 'neotradicional'
  | 'acuarela'
  | 'geometrico'
  | 'dotwork'
  | 'otro';

export const TATTOO_STYLES: TattooStyle[] = [
  'blackwork',
  'realismo',
  'japones',
  'neotradicional',
  'acuarela',
  'geometrico',
  'dotwork',
  'otro',
];

export class TattooWork extends DomainEntity {
  constructor(
    id: string,
    public studioId: string,
    public clientId: string,
    public artistId: string | undefined,
    public description: string,
    public bodyArea: string | undefined,
    public style: TattooStyle | undefined,
    public estimatedSessions: number | undefined,
    public estimatedBudget: number | undefined,
    public notes: string | undefined,
    public status: TattooWorkStatus,
    public createdByUserId: string,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
  }
}

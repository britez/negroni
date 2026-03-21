import { StudioAvailability } from './studio-availability.entity';

export const STUDIO_AVAILABILITY_REPOSITORY = Symbol('IStudioAvailabilityRepository');

export interface IStudioAvailabilityRepository {
  findByStudio(studioId: string): Promise<StudioAvailability | null>;
  save(availability: StudioAvailability): Promise<StudioAvailability>;
}

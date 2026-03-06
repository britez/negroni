import { ArtistProfile } from './artist-profile.entity';

export const ARTIST_PROFILE_REPOSITORY = Symbol('IArtistProfileRepository');

export interface IArtistProfileRepository {
  findById(id: string): Promise<ArtistProfile | null>;
  findByUserId(userId: string): Promise<ArtistProfile | null>;
  findByStudio(studioId: string): Promise<ArtistProfile[]>;
  save(profile: ArtistProfile): Promise<ArtistProfile>;
}

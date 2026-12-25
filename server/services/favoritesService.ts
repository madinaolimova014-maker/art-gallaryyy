import { MuseumStore } from '../store.ts';
import { HttpError } from '../auth.ts';
import type { Artwork } from '../types.ts';

export class FavoritesService {
  constructor(private store: MuseumStore) {}

  listForUser(userId: string): Artwork[] {
    const favIds = new Set(
      this.store.db.favorites
        .filter((f) => f.userId === userId)
        .map((f) => f.artworkId)
    );
    return this.store.db.artworks.filter((w) => favIds.has(w.id));
  }

  listIdsForUser(userId: string): string[] {
    return this.store.db.favorites
      .filter((f) => f.userId === userId)
      .map((f) => f.artworkId);
  }

  add(userId: string, artworkId: string): { favorited: true; artworkId: string } {
    const artwork = this.store.db.artworks.find((w) => w.id === artworkId);
    if (!artwork) throw new HttpError(404, 'Artwork not found');

    const exists = this.store.db.favorites.some(
      (f) => f.userId === userId && f.artworkId === artworkId
    );
    if (!exists) {
      this.store.db.favorites.push({
        userId,
        artworkId,
        createdAt: new Date().toISOString(),
      });
      this.store.persist();
    }
    return { favorited: true, artworkId };
  }

  remove(userId: string, artworkId: string): { favorited: false; artworkId: string } {
    this.store.db.favorites = this.store.db.favorites.filter(
      (f) => !(f.userId === userId && f.artworkId === artworkId)
    );
    this.store.persist();
    return { favorited: false, artworkId };
  }

  toggle(userId: string, artworkId: string): { favorited: boolean; artworkId: string } {
    const exists = this.store.db.favorites.some(
      (f) => f.userId === userId && f.artworkId === artworkId
    );
    if (exists) {
      return this.remove(userId, artworkId);
    }
    return this.add(userId, artworkId);
  }
}

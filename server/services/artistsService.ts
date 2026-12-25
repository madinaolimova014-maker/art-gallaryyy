import crypto from 'crypto';
import { MuseumStore } from '../store.ts';
import { HttpError } from '../auth.ts';
import type { Artist, Artwork } from '../types.ts';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '')
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-+|-+$/g, '');
}

export class ArtistsService {
  constructor(private store: MuseumStore) {}

  findAll(params?: {
    search?: string;
    movement?: string;
    country?: string;
    period?: string;
    featured?: boolean;
    page?: number;
    limit?: number;
  }): { items: (Artist & { artworkCount: number })[]; total: number; page: number; limit: number } {
    let items = [...this.store.db.artists].sort((a, b) => a.sortOrder - b.sortOrder);

    if (params?.search) {
      const q = params.search.trim().toLowerCase();
      items = items.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.country.toLowerCase().includes(q) ||
          a.movement.toLowerCase().includes(q) ||
          a.bio.toLowerCase().includes(q)
      );
    }
    if (params?.movement && params.movement !== 'All') {
      items = items.filter((a) => a.movement.toLowerCase() === params.movement!.toLowerCase());
    }
    if (params?.country && params.country !== 'All') {
      items = items.filter((a) => a.country.toLowerCase() === params.country!.toLowerCase());
    }
    if (params?.period && params.period !== 'All') {
      items = items.filter((a) => a.period.toLowerCase() === params.period!.toLowerCase());
    }
    if (params?.featured !== undefined) {
      items = items.filter((a) => a.featured === params.featured);
    }

    const total = items.length;
    const limit = Math.max(1, Math.min(100, params?.limit ?? 50));
    const page = Math.max(1, params?.page ?? 1);
    const start = (page - 1) * limit;
    const paged = items.slice(start, start + limit).map((artist) => ({
      ...artist,
      artworkCount: this.store.db.artworks.filter((w) => w.artistId === artist.id).length,
    }));

    return { items: paged, total, page, limit };
  }

  findOne(idOrSlug: string): Artist & { artworks: Artwork[] } {
    const artist = this.store.db.artists.find((a) => a.id === idOrSlug || a.slug === idOrSlug);
    if (!artist) throw new HttpError(404, 'Artist not found');
    const artworks = this.store.db.artworks
      .filter((w) => w.artistId === artist.id)
      .sort((a, b) => a.year - b.year);
    return { ...artist, artworks };
  }

  create(input: Omit<Artist, 'id' | 'slug' | 'sortOrder'>): Artist {
    const exists = this.store.db.artists.some(
      (a) => a.name.toLowerCase() === input.name.trim().toLowerCase()
    );
    if (exists) {
      throw new HttpError(409, 'An artist with this name already exists');
    }

    const artist: Artist = {
      ...input,
      id: `artist-${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(input.name),
      sortOrder: this.store.db.artists.length + 1,
      visual: input.visual ?? {
        style: 'renaissance',
        palette: ['#5D6B57', '#DFD5C3', '#8B7961', '#2B2A26'],
        motif: 'figure',
      },
      quote: input.quote ?? '',
      deathDate: input.deathDate ?? null,
      deathPlace: input.deathPlace ?? null,
      portraitUrl: input.portraitUrl ?? null,
      featured: Boolean(input.featured),
    };

    this.store.db.artists.push(artist);
    this.store.persist();
    return artist;
  }

  update(id: string, input: Partial<Artist>): Artist {
    const artist = this.store.db.artists.find((a) => a.id === id);
    if (!artist) throw new HttpError(404, 'Artist not found');
    Object.assign(artist, input);
    if (input.name) {
      artist.slug = slugify(input.name);
      this.store.db.artworks.forEach((w) => {
        if (w.artistId === id) w.artistName = artist.name;
      });
    }
    this.store.persist();
    return artist;
  }

  remove(id: string): { deleted: true; id: string } {
    const idx = this.store.db.artists.findIndex((a) => a.id === id);
    if (idx === -1) throw new HttpError(404, 'Artist not found');
    this.store.db.artists.splice(idx, 1);
    this.store.persist();
    return { deleted: true, id };
  }
}

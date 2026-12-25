import crypto from 'crypto';
import { MuseumStore } from '../store.ts';
import { HttpError } from '../auth.ts';
import type { Artwork } from '../types.ts';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '')
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-+|-+$/g, '');
}

export class ArtworksService {
  constructor(private store: MuseumStore) {}

  findAll(params?: {
    search?: string;
    period?: string;
    movement?: string;
    country?: string;
    artistId?: string;
    collectionId?: string;
    yearFrom?: number;
    yearTo?: number;
    popular?: boolean;
    isLatest?: boolean;
    page?: number;
    limit?: number;
  }): { items: Artwork[]; total: number; page: number; limit: number } {
    let items = [...this.store.db.artworks];

    if (params?.search) {
      const q = params.search.trim().toLowerCase();
      items = items.filter(
        (w) =>
          w.title.toLowerCase().includes(q) ||
          w.artistName.toLowerCase().includes(q) ||
          w.movement.toLowerCase().includes(q) ||
          w.period.toLowerCase().includes(q) ||
          w.country.toLowerCase().includes(q) ||
          w.location.toLowerCase().includes(q) ||
          w.description.toLowerCase().includes(q)
      );
    }
    if (params?.period && params.period !== 'All') {
      items = items.filter((w) => w.period.toLowerCase() === params.period!.toLowerCase());
    }
    if (params?.movement && params.movement !== 'All') {
      items = items.filter((w) => w.movement.toLowerCase() === params.movement!.toLowerCase());
    }
    if (params?.country && params.country !== 'All') {
      items = items.filter((w) => w.country.toLowerCase() === params.country!.toLowerCase());
    }
    if (params?.artistId) {
      items = items.filter((w) => w.artistId === params.artistId);
    }
    if (params?.collectionId) {
      items = items.filter((w) => w.collectionIds.includes(params.collectionId!));
    }
    if (params?.yearFrom !== undefined && !Number.isNaN(params.yearFrom)) {
      items = items.filter((w) => w.year >= params.yearFrom!);
    }
    if (params?.yearTo !== undefined && !Number.isNaN(params.yearTo)) {
      items = items.filter((w) => w.year <= params.yearTo!);
    }
    if (params?.popular !== undefined) {
      items = items.filter((w) => w.popular === params.popular);
    }
    if (params?.isLatest !== undefined) {
      items = items.filter((w) => w.isLatest === params.isLatest);
    }

    const total = items.length;
    const limit = Math.max(1, Math.min(100, params?.limit ?? 50));
    const page = Math.max(1, params?.page ?? 1);
    const start = (page - 1) * limit;

    return { items: items.slice(start, start + limit), total, page, limit };
  }

  findOne(idOrSlug: string): Artwork & { relatedArtworks: Artwork[] } {
    const artwork = this.store.db.artworks.find((w) => w.id === idOrSlug || w.slug === idOrSlug);
    if (!artwork) throw new HttpError(404, 'Artwork not found');
    const relatedArtworks = this.store.db.artworks
      .filter(
        (w) =>
          w.id !== artwork.id &&
          (w.movement === artwork.movement ||
            w.artistId === artwork.artistId ||
            w.period === artwork.period)
      )
      .slice(0, 6);
    return { ...artwork, relatedArtworks };
  }

  getFilterFacets() {
    const artworks = this.store.db.artworks;
    const artists = this.store.db.artists;
    return {
      periods: Array.from(new Set([...artworks.map((w) => w.period), ...artists.map((a) => a.period)])).sort(),
      movements: Array.from(new Set([...artworks.map((w) => w.movement), ...artists.map((a) => a.movement)])).sort(),
      countries: Array.from(new Set([...artworks.map((w) => w.country), ...artists.map((a) => a.country)])).sort(),
      years: {
        min: Math.min(...artworks.map((w) => w.year)),
        max: Math.max(...artworks.map((w) => w.year)),
      },
    };
  }

  create(
    input: Partial<Artwork> & {
      title: string;
      artistId: string;
      year: number;
      period: string;
      movement: string;
      country: string;
      medium: string;
      location: string;
      description: string;
    }
  ): Artwork {
    const artist = this.store.db.artists.find((a) => a.id === input.artistId);
    if (!artist) throw new HttpError(404, 'Referenced artist not found');

    const artwork: Artwork = {
      id: `art-${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(input.title),
      title: input.title,
      artistId: artist.id,
      artistName: artist.name,
      year: input.year,
      yearDisplay: input.yearDisplay ?? String(input.year),
      period: input.period,
      movement: input.movement,
      country: input.country,
      medium: input.medium,
      dimensions: input.dimensions ?? 'Variable dimensions',
      location: input.location,
      description: input.description,
      historicalBackground: input.historicalBackground ?? input.description,
      interestingFacts: input.interestingFacts ?? [],
      quote: input.quote ?? artist.quote,
      imageUrl: input.imageUrl ?? null,
      visual: input.visual ?? artist.visual,
      collectionIds: input.collectionIds ?? [],
      popular: Boolean(input.popular),
      isLatest: input.isLatest ?? true,
      createdAt: new Date().toISOString(),
    };

    this.store.db.artworks.unshift(artwork);
    this.store.db.collections.forEach((col) => {
      if (artwork.collectionIds.includes(col.id) && !col.artworkIds.includes(artwork.id)) {
        col.artworkIds.push(artwork.id);
      }
    });
    this.store.persist();
    return artwork;
  }

  update(id: string, input: Partial<Artwork>): Artwork {
    const artwork = this.store.db.artworks.find((w) => w.id === id);
    if (!artwork) throw new HttpError(404, 'Artwork not found');

    if (input.artistId && input.artistId !== artwork.artistId) {
      const artist = this.store.db.artists.find((a) => a.id === input.artistId);
      if (!artist) throw new HttpError(404, 'Referenced artist not found');
      artwork.artistId = artist.id;
      artwork.artistName = artist.name;
    }

    Object.assign(artwork, input);
    if (input.title) artwork.slug = slugify(input.title);
    this.store.persist();
    return artwork;
  }

  remove(id: string): { deleted: true; id: string } {
    const idx = this.store.db.artworks.findIndex((w) => w.id === id);
    if (idx === -1) throw new HttpError(404, 'Artwork not found');
    this.store.db.artworks.splice(idx, 1);
    this.store.db.collections.forEach((c) => {
      c.artworkIds = c.artworkIds.filter((wid) => wid !== id);
    });
    this.store.db.favorites = this.store.db.favorites.filter((f) => f.artworkId !== id);
    this.store.persist();
    return { deleted: true, id };
  }
}

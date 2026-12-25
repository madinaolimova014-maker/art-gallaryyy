import crypto from 'crypto';
import { MuseumStore } from '../store.ts';
import { HttpError } from '../auth.ts';
import type { Artwork, Collection } from '../types.ts';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '')
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-+|-+$/g, '');
}

export class CollectionsService {
  constructor(private store: MuseumStore) {}

  findAll(): (Collection & { artworkCount: number })[] {
    return [...this.store.db.collections]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((col) => ({
        ...col,
        artworkCount: col.artworkIds.filter((id) =>
          this.store.db.artworks.some((w) => w.id === id)
        ).length,
      }));
  }

  findOne(idOrSlug: string): Collection & { artworks: Artwork[] } {
    const collection = this.store.db.collections.find(
      (c) => c.id === idOrSlug || c.slug === idOrSlug
    );
    if (!collection) throw new HttpError(404, 'Collection not found');
    const artworks = collection.artworkIds
      .map((id) => this.store.db.artworks.find((w) => w.id === id))
      .filter((w): w is Artwork => Boolean(w));
    return { ...collection, artworks };
  }

  create(
    input: Partial<Collection> & { title: string; description: string }
  ): Collection {
    const collection: Collection = {
      id: `col-${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(input.title),
      title: input.title,
      subtitle: input.subtitle ?? 'Curated Exhibition',
      description: input.description,
      curatorialNote: input.curatorialNote ?? '',
      coverImageUrl: input.coverImageUrl ?? null,
      visual: input.visual ?? {
        style: 'impressionism',
        palette: ['#7C8F77', '#E7E1CF', '#7B95AC', '#4F5A45'],
        motif: 'horizon',
      },
      artworkIds: input.artworkIds ?? [],
      featured: Boolean(input.featured),
      sortOrder: this.store.db.collections.length + 1,
    };

    this.store.db.collections.push(collection);
    this.store.persist();
    return collection;
  }

  update(id: string, input: Partial<Collection>): Collection {
    const collection = this.store.db.collections.find((c) => c.id === id);
    if (!collection) throw new HttpError(404, 'Collection not found');
    Object.assign(collection, input);
    if (input.title) collection.slug = slugify(input.title);
    this.store.persist();
    return collection;
  }

  remove(id: string): { deleted: true; id: string } {
    const idx = this.store.db.collections.findIndex((c) => c.id === id);
    if (idx === -1) throw new HttpError(404, 'Collection not found');
    this.store.db.collections.splice(idx, 1);
    this.store.db.artworks.forEach((w) => {
      w.collectionIds = w.collectionIds.filter((cid) => cid !== id);
    });
    this.store.persist();
    return { deleted: true, id };
  }
}

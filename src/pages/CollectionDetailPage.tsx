import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Heart } from 'lucide-react';
import { museumApi } from '../lib/api.ts';
import { useGallery } from '../context/GalleryContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { ArtworkVisual } from '../components/ArtworkVisual.tsx';
import type { Collection } from '../types.ts';

export function CollectionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { openViewer, favoriteIds, toggleFavorite } = useGallery();
  const { t } = usePreferences();
  const [collection, setCollection] = useState<Collection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    museumApi
      .getCollection(id)
      .then(setCollection)
      .catch(() => setError('Collection not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-6 py-24 text-center">
        <p className="font-serif text-2xl text-[#666055] dark:text-[#a8a296]">Opening exhibition wing…</p>
      </div>
    );
  }

  if (error || !collection) {
    return (
      <div className="mx-auto max-w-[1280px] px-6 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#2b2823] dark:text-[#f0ebe0]">{error ?? 'Collection unavailable'}</h1>
        <Link
          to="/collections"
          className="mt-4 inline-flex items-center gap-1.5 text-[#53634f] hover:underline dark:text-[#c9a863]"
        >
          <ArrowLeft className="h-4 w-4" /> {t('collections.back')}
        </Link>
      </div>
    );
  }

  const works = collection.artworks ?? [];

  return (
    <div className="watercolor-paper pb-20">
      <div className="mx-auto max-w-[1360px] px-6 pt-10 sm:px-8">
        <Link
          to="/collections"
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#53634f] hover:underline dark:text-[#c9a863]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('collections.back')}
        </Link>

        <div className="mt-6 grid items-center gap-8 border-b border-[#dfd7c8] pb-10 dark:border-[#2e3129] lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs tracking-[0.16em] uppercase text-[#53634f] dark:text-[#c9a863]">
              {t('collections.wing')} · {works.length} {t('collections.works')}
            </p>
            <h1 className="mt-1 font-serif text-[clamp(2.8rem,5vw,4.3rem)] font-medium leading-[1.04] text-[#2b2823] dark:text-[#f0ebe0]">
              {collection.title}
            </h1>
            <p className="mt-2 font-serif text-[21px] italic text-[#575249] dark:text-[#bfb9ac]">
              {collection.subtitle}
            </p>
            <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-[#3e3a33] dark:text-[#bfb9ac]">
              {collection.description}
            </p>
            {collection.curatorialNote && (
              <p className="mt-3 max-w-2xl text-[13.5px] italic text-[#666055] dark:text-[#a8a296]">
                {t('collections.curatorNote')}: {collection.curatorialNote}
              </p>
            )}
            {works.length > 0 && (
              <button
                type="button"
                onClick={() => openViewer(works)}
                className="mt-6 rounded-full bg-[#53634f] px-6 py-2.5 text-[13.5px] font-medium text-[#f8f5ee] transition-colors hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
              >
                {t('collections.tour3d')}
              </button>
            )}
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] overflow-hidden rounded-[22px] border border-[#dad1c1] shadow-md dark:border-[#2e3129] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]">
              <ArtworkVisual
                src={collection.coverImageUrl}
                alt={collection.title}
                visual={collection.visual}
                title={collection.title}
                className="h-full w-full"
              />
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((art) => {
            const isFav = favoriteIds.has(art.id);
            return (
              <article key={art.id} className="group">
                <div className="relative overflow-hidden rounded-2xl border border-[#dfd7c8] bg-white/60 shadow-sm dark:border-[#2e3129] dark:bg-[#1c1e1a]">
                  <button
                    type="button"
                    onClick={() => openViewer(works, art.id)}
                    className="block w-full"
                  >
                    <ArtworkVisual
                      src={art.imageUrl}
                      alt={art.title}
                      visual={art.visual}
                      title={art.title}
                      className="aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-105"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(art.id)}
                    aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                    className={`absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
                      isFav
                        ? 'bg-[#c96f63] text-white'
                        : 'bg-[#f8f5ee]/85 text-[#2b2823] dark:bg-[#181915]/80 dark:text-[#f0ebe0]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => openViewer(works, art.id)}
                    className="text-left font-serif text-[22px] font-medium text-[#2b2823] hover:text-[#53634f] dark:text-[#f0ebe0] dark:hover:text-[#c9a863]"
                  >
                    {art.title}
                  </button>
                  <p className="text-[12.5px] text-[#666055] dark:text-[#a8a296]">
                    {art.artistName} · {art.yearDisplay} · {art.location}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

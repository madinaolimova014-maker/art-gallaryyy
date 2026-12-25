import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Heart } from 'lucide-react';
import { museumApi } from '../lib/api.ts';
import { useGallery } from '../context/GalleryContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { ArtworkVisual } from '../components/ArtworkVisual.tsx';
import type { Artist, Artwork } from '../types.ts';

export function ArtistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { openViewer, favoriteIds, toggleFavorite, allArtworks } = useGallery();
  const { t } = usePreferences();
  const [artist, setArtist] = useState<Artist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    museumApi
      .getArtist(id)
      .then((data) => setArtist(data))
      .catch(() => setError('Artist not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-24 text-center">
        <p className="font-serif text-2xl text-[#666055] dark:text-[#a8a296]">…</p>
      </div>
    );
  }

  if (error || !artist) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#2b2823] dark:text-[#f0ebe0]">{error}</h1>
        <Link to="/artists" className="mt-5 inline-flex items-center gap-2 text-[#53634f] dark:text-[#c9a863] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          {t('artists.back')}
        </Link>
      </div>
    );
  }

  const works: Artwork[] = artist.artworks ?? [];

  return (
    <div className="watercolor-paper pb-20">
      <div className="mx-auto max-w-[1240px] px-6 pt-10 sm:px-8">
        <Link
          to="/artists"
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#53634f] dark:text-[#c9a863] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('artists.back')}
        </Link>

        <div className="mt-8 grid items-stretch gap-10 lg:grid-cols-12">
          <div className="overflow-hidden rounded-[24px] border border-[#d9d0c0] bg-[#ebe4d7] shadow-md dark:border-[#34372f] dark:bg-[#1e201b] lg:col-span-5">
            <ArtworkVisual
              src={artist.portraitUrl}
              alt={artist.name}
              visual={artist.visual}
              title={artist.name}
              isPortrait
              showMonogram={!artist.portraitUrl}
              className="aspect-[3/4] h-full w-full"
            />
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs tracking-[0.16em] uppercase text-[#53634f] dark:text-[#c9a863]">
              {artist.movement} · {artist.period} · {artist.country}
            </p>
            <h1 className="mt-2 font-serif text-[clamp(2.8rem,5vw,4.6rem)] font-medium leading-[1.03] text-[#2b2823] dark:text-[#f2ede3]">
              {artist.name}
            </h1>

            <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-[#dfd7c8] py-5 dark:border-[#2e3129] sm:grid-cols-2">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#666055] dark:text-[#a8a296]">{t('artists.born')}</dt>
                <dd className="tabular-nums mt-0.5 font-serif text-[20px] text-[#2b2823] dark:text-[#f0ebe0]">
                  {artist.birthDate}
                </dd>
                <dd className="text-[13px] text-[#666055] dark:text-[#a8a296]">{artist.birthPlace}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#666055] dark:text-[#a8a296]">{t('artists.died')}</dt>
                <dd className="tabular-nums mt-0.5 font-serif text-[20px] text-[#2b2823] dark:text-[#f0ebe0]">
                  {artist.deathDate ?? t('artists.present')}
                </dd>
                {artist.deathPlace && (
                  <dd className="text-[13px] text-[#666055] dark:text-[#a8a296]">{artist.deathPlace}</dd>
                )}
              </div>
            </dl>

            <p className="mt-6 max-w-prose text-[16px] leading-relaxed text-[#3d3932] dark:text-[#cfc9bc]">
              {artist.bio}
            </p>

            {artist.quote && (
              <blockquote className="mt-6 font-serif text-[22px] italic leading-snug text-[#53634f] dark:text-[#d8be7d]">
                “{artist.quote}”
              </blockquote>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              {works.length > 0 && (
                <button
                  type="button"
                  onClick={() => openViewer(works)}
                  className="rounded-full bg-[#53634f] px-6 py-2.5 text-[13.5px] font-medium text-[#f8f5ee] hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
                >
                  {t('artists.view3d')}
                </button>
              )}
              <Link
                to="/archives"
                className="rounded-full border border-[#cfc5b2] bg-white/70 px-6 py-2.5 text-[13.5px] font-medium text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#3c3f35] dark:bg-[#1f211c] dark:text-[#f0ebe0] dark:hover:bg-[#2a2d26]"
              >
                {t('artists.exploreArchives')}
              </Link>
            </div>
          </div>
        </div>

        <section className="mt-16 border-t border-[#dfd7c8] pt-10 dark:border-[#2e3129]">
          <h2 className="font-serif text-[32px] font-medium text-[#2b2823] dark:text-[#f2ede3]">
            {t('artists.selectedWorks')} ({works.length})
          </h2>

          {works.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-[#dfd7c8] bg-[#f4efe5] p-8 text-center dark:border-[#32352c] dark:bg-[#1c1e1a]">
              <p className="font-serif text-xl text-[#4f4a41] dark:text-[#d6d0c3]">
                {t('artists.cataloguing')}
              </p>
              <button
                type="button"
                onClick={() => openViewer(allArtworks)}
                className="mt-4 rounded-full bg-[#53634f] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612]"
              >
                {t('artists.browseRelated')}
              </button>
            </div>
          ) : (
            <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {works.map((art) => {
                const isFav = favoriteIds.has(art.id);
                return (
                  <article key={art.id} className="group">
                    <div className="relative overflow-hidden rounded-2xl border border-[#dfd7c8] bg-white/60 shadow-sm dark:border-[#34372f] dark:bg-[#1e201b]">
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
                        aria-label={isFav ? t('viewer.saved') : t('viewer.favorite')}
                        className={`absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md ${
                          isFav ? 'bg-[#c96f63] text-white' : 'bg-[#f8f5ee]/85 text-[#2b2823] dark:bg-[#181915]/75 dark:text-[#f0ebe0]'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <h3 className="mt-3 font-serif text-[22px] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                      {art.title}
                    </h3>
                    <p className="text-[12.5px] text-[#666055] dark:text-[#a8a296]">
                      {art.yearDisplay} · {art.medium} · {art.location}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { museumApi } from '../lib/api.ts';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { ArtworkVisual } from '../components/ArtworkVisual.tsx';
import type { Collection } from '../types.ts';

export function CollectionsPage() {
  const { t } = usePreferences();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    museumApi
      .listCollections()
      .then(setCollections)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="watercolor-paper pb-20">
      <section className="mx-auto max-w-[1360px] px-6 pt-12 sm:px-8">
        <div className="border-b border-[#dfd7c8] pb-7 dark:border-[#2e3129]">
          <p className="text-xs tracking-[0.16em] uppercase text-[#53634f] dark:text-[#c9a863]">
            {t('collections.kicker')}
          </p>
          <h1 className="mt-1 font-serif text-[clamp(2.8rem,5vw,4.2rem)] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
            {t('collections.title')}
          </h1>
          <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-[#575249] dark:text-[#a8a296]">
            {t('collections.sub')}
          </p>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="aspect-[4/3] animate-pulse rounded-2xl bg-[#ebe4d7] dark:bg-[#22241f]" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {collections.map((col, idx) => (
              <Link
                key={col.id}
                to={`/collections/${col.slug}`}
                className="group flex flex-col overflow-hidden rounded-[22px] border border-[#dad1c1] bg-[#f8f5ee]/90 shadow-[0_10px_28px_rgba(43,40,35,0.05)] transition-shadow hover:shadow-lg dark:border-[#2e3129] dark:bg-[#1c1e1a]/95 dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#ebe4d7] dark:bg-[#23251f]">
                  <ArtworkVisual
                    src={col.coverImageUrl}
                    alt={col.title}
                    visual={col.visual}
                    title={col.title}
                    className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="tabular-nums text-[11.5px] text-[#53634f] dark:text-[#c9a863]">
                      {String(idx + 1).padStart(2, '0')} · {col.artworkCount ?? col.artworkIds.length}{' '}
                      {t('collections.works')}
                    </p>
                    <h2 className="mt-1 font-serif text-[27px] font-medium leading-tight text-[#2b2823] group-hover:text-[#53634f] dark:text-[#f0ebe0] dark:group-hover:text-[#c9a863]">
                      {col.title}
                    </h2>
                    <p className="mt-1 font-serif text-[16px] italic text-[#666055] dark:text-[#a8a296]">
                      {col.subtitle}
                    </p>
                    <p className="mt-3 line-clamp-3 text-[13.5px] leading-relaxed text-[#4e4940] dark:text-[#bfb9ac]">
                      {col.description}
                    </p>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#53634f] dark:text-[#c9a863]">
                    {t('collections.enter')}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

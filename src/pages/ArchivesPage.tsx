import { useEffect, useState } from 'react';
import { Heart, LayoutGrid, List, Search, X } from 'lucide-react';
import { museumApi } from '../lib/api.ts';
import { useGallery } from '../context/GalleryContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { ArtworkVisual } from '../components/ArtworkVisual.tsx';
import type { Artist, Artwork } from '../types.ts';

export function ArchivesPage() {
  const { openViewer, favoriteIds, toggleFavorite } = useGallery();
  const { t } = usePreferences();
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [facets, setFacets] = useState<{
    periods: string[];
    movements: string[];
    countries: string[];
    years: { min: number; max: number };
  }>({ periods: [], movements: [], countries: [], years: { min: 1400, max: 2026 } });

  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState('All');
  const [movement, setMovement] = useState('All');
  const [country, setCountry] = useState('All');
  const [artistId, setArtistId] = useState('');
  const [yearFrom, setYearFrom] = useState('');
  const [yearTo, setYearTo] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'catalog'>('grid');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([museumApi.getFacets(), museumApi.listArtists({ limit: 100 })]).then(
      ([facetRes, artistRes]) => {
        setFacets(facetRes);
        setArtists(artistRes.items);
      }
    );
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(true);
      museumApi
        .listArtworks({
          search: search || undefined,
          period: period !== 'All' ? period : undefined,
          movement: movement !== 'All' ? movement : undefined,
          country: country !== 'All' ? country : undefined,
          artistId: artistId || undefined,
          yearFrom: yearFrom ? Number(yearFrom) : undefined,
          yearTo: yearTo ? Number(yearTo) : undefined,
          limit: 60,
        })
        .then((res) => setArtworks(res.items))
        .finally(() => setLoading(false));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [search, period, movement, country, artistId, yearFrom, yearTo]);

  const hasFilters = Boolean(search || period !== 'All' || movement !== 'All' || country !== 'All' || artistId || yearFrom || yearTo);

  const resetFilters = () => {
    setSearch('');
    setPeriod('All');
    setMovement('All');
    setCountry('All');
    setArtistId('');
    setYearFrom('');
    setYearTo('');
  };

  return (
    <div className="watercolor-paper pb-20">
      <section className="mx-auto max-w-[1360px] px-6 pt-12 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#dfd7c8] pb-6 dark:border-[#2e3129] md:flex-row md:items-end">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#53634f] dark:text-[#c9a863]">
              {t('archives.kicker')}
            </p>
            <h1 className="mt-1 font-serif text-[clamp(2.8rem,5vw,4.2rem)] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
              {t('archives.title')}
            </h1>
            <p className="mt-2 max-w-2xl text-[15px] text-[#575249] dark:text-[#a8a296]">
              {t('archives.sub')}
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-[#d6ccb9] bg-[#f1ebe0] p-1 dark:border-[#32352c] dark:bg-[#1e201b]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label={t('archives.grid')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-[#2b2823] shadow-sm dark:bg-[#c9a863] dark:text-[#181612]'
                  : 'text-[#666055] dark:text-[#a8a296]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {t('archives.grid')}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('catalog')}
              aria-label={t('archives.catalog')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                viewMode === 'catalog'
                  ? 'bg-white text-[#2b2823] shadow-sm dark:bg-[#c9a863] dark:text-[#181612]'
                  : 'text-[#666055] dark:text-[#a8a296]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              {t('archives.catalog')}
            </button>
          </div>
        </div>

        {/* Multi-facet Filter Bar */}
        <div className="mt-7 grid gap-3 rounded-2xl border border-[#dfd7c8] bg-[#f4efe5]/90 p-5 dark:border-[#2e3129] dark:bg-[#1c1e1a]/95 sm:grid-cols-2 lg:grid-cols-6">
          <label className="relative sm:col-span-2 lg:col-span-2">
            <span className="sr-only">{t('archives.searchPlaceholder')}</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777064] dark:text-[#8f897e]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('archives.searchPlaceholder')}
              className="w-full rounded-xl border border-[#d6ccb9] bg-white py-2.5 pl-9 pr-4 text-[13.5px] text-[#2b2823] focus:border-[#53634f] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0] dark:placeholder:text-[#868176] dark:focus:border-[#c9a863]"
            />
          </label>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            aria-label={t('archives.allPeriods')}
            className="rounded-xl border border-[#d6ccb9] bg-white px-3.5 py-2.5 text-[13.5px] text-[#2b2823] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0]"
          >
            <option value="All">{t('archives.allPeriods')}</option>
            {facets.periods.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          <select
            value={movement}
            onChange={(e) => setMovement(e.target.value)}
            aria-label={t('archives.allMovements')}
            className="rounded-xl border border-[#d6ccb9] bg-white px-3.5 py-2.5 text-[13.5px] text-[#2b2823] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0]"
          >
            <option value="All">{t('archives.allMovements')}</option>
            {facets.movements.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>

          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            aria-label={t('archives.allCountries')}
            className="rounded-xl border border-[#d6ccb9] bg-white px-3.5 py-2.5 text-[13.5px] text-[#2b2823] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0]"
          >
            <option value="All">{t('archives.allCountries')}</option>
            {facets.countries.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={artistId}
            onChange={(e) => setArtistId(e.target.value)}
            aria-label={t('archives.allArtists')}
            className="rounded-xl border border-[#d6ccb9] bg-white px-3.5 py-2.5 text-[13.5px] text-[#2b2823] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0]"
          >
            <option value="">{t('archives.allArtists')}</option>
            {artists.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>

          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
            <input
              type="number"
              placeholder={`${facets.years.min}`}
              value={yearFrom}
              onChange={(e) => setYearFrom(e.target.value)}
              className="tabular-nums w-full rounded-xl border border-[#d6ccb9] bg-white px-3.5 py-2 text-[13.5px] text-[#2b2823] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0] dark:placeholder:text-[#868176]"
            />
            <span className="text-[#666055] dark:text-[#a8a296]">—</span>
            <input
              type="number"
              placeholder={`${facets.years.max}`}
              value={yearTo}
              onChange={(e) => setYearTo(e.target.value)}
              className="tabular-nums w-full rounded-xl border border-[#d6ccb9] bg-white px-3.5 py-2 text-[13.5px] text-[#2b2823] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0] dark:placeholder:text-[#868176]"
            />
          </div>

          <div className="flex items-center justify-between gap-3 sm:col-span-2 lg:col-span-3">
            <p className="tabular-nums text-[13px] text-[#666055] dark:text-[#a8a296]">
              {loading ? '…' : `${artworks.length} ${t('archives.records')}`}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-full border border-[#d6ccb9] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#393d33] dark:bg-[#22241f] dark:text-[#f0ebe0] dark:hover:bg-[#2c2f27]"
              >
                <X className="h-3.5 w-3.5" />
                {t('archives.reset')}
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/3] animate-pulse rounded-2xl bg-[#ebe4d7] dark:bg-[#22241f]" />
            ))}
          </div>
        ) : artworks.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-serif text-3xl text-[#2b2823] dark:text-[#f0ebe0]">{t('archives.emptyTitle')}</p>
            <p className="mt-2 text-[14px] text-[#666055] dark:text-[#a8a296]">{t('archives.emptySub')}</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {artworks.map((art) => {
              const isFav = favoriteIds.has(art.id);
              return (
                <article key={art.id} className="group">
                  <div className="relative overflow-hidden rounded-2xl border border-[#dfd7c8] bg-white/60 shadow-sm dark:border-[#2e3129] dark:bg-[#1c1e1a]">
                    <button
                      type="button"
                      onClick={() => openViewer(artworks, art.id)}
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
                  <button
                    type="button"
                    onClick={() => openViewer(artworks, art.id)}
                    className="mt-3 block text-left font-serif text-[20px] font-medium text-[#2b2823] hover:text-[#53634f] dark:text-[#f0ebe0] dark:hover:text-[#c9a863]"
                  >
                    {art.title}
                  </button>
                  <p className="text-[12.5px] text-[#666055] dark:text-[#a8a296]">
                    {art.artistName} · {art.year} · {art.movement}
                  </p>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-9 overflow-x-auto rounded-2xl border border-[#dfd7c8] bg-[#f8f5ee]/90 dark:border-[#2e3129] dark:bg-[#1c1e1a]/95">
            <table className="w-full min-w-[720px] text-left text-[13.5px]">
              <thead className="border-b border-[#dfd7c8] bg-[#f1ebe0] text-[11.5px] uppercase tracking-[0.12em] text-[#666055] dark:border-[#2e3129] dark:bg-[#23251f] dark:text-[#a8a296]">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">{t('admin.artworks')}</th>
                  <th className="px-4 py-3.5 font-semibold">{t('admin.artists')}</th>
                  <th className="px-4 py-3.5 font-semibold">{t('viewer.date')}</th>
                  <th className="px-4 py-3.5 font-semibold">{t('archives.allMovements')}</th>
                  <th className="px-4 py-3.5 font-semibold">{t('archives.allCountries')}</th>
                  <th className="px-4 py-3.5 font-semibold">{t('viewer.location')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e6dfd1] dark:divide-[#2a2d25]">
                {artworks.map((art) => (
                  <tr
                    key={art.id}
                    onClick={() => openViewer(artworks, art.id)}
                    className="cursor-pointer transition-colors hover:bg-[#f1ebe0]/60 dark:hover:bg-[#262922]"
                  >
                    <td className="px-4 py-3.5 font-serif text-[18px] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                      {art.title}
                    </td>
                    <td className="px-4 py-3.5 text-[#4d483f] dark:text-[#bfb9ac]">{art.artistName}</td>
                    <td className="tabular-nums px-4 py-3.5 text-[#4d483f] dark:text-[#bfb9ac]">{art.year}</td>
                    <td className="px-4 py-3.5 text-[#666055] dark:text-[#a8a296]">{art.movement}</td>
                    <td className="px-4 py-3.5 text-[#666055] dark:text-[#a8a296]">{art.country}</td>
                    <td className="px-4 py-3.5 text-[#666055] dark:text-[#a8a296]">{art.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

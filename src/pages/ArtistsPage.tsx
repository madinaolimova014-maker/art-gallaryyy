import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { museumApi } from '../lib/api.ts';
import { useGallery } from '../context/GalleryContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { ArtworkVisual } from '../components/ArtworkVisual.tsx';
import type { Artist, Artwork } from '../types.ts';

export function ArtistsPage() {
  const { openViewer } = useGallery();
  const { t } = usePreferences();
  const [artists, setArtists] = useState<Artist[]>([]);
  const [allArtworks, setAllArtworks] = useState<Artwork[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [search, setSearch] = useState('');
  const [movement, setMovement] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      museumApi.listArtists({ limit: 100 }),
      museumApi.listArtworks({ limit: 100 }),
    ])
      .then(([artistRes, artRes]) => {
        setArtists(artistRes.items);
        setAllArtworks(artRes.items);
        const leoIdx = artistRes.items.findIndex((a) => a.slug === 'leonardo-da-vinci');
        setSelectedIndex(leoIdx >= 0 ? leoIdx : 0);
      })
      .finally(() => setLoading(false));
  }, []);

  const spotlight = artists[selectedIndex];
  const spotlightWorks = useMemo(
    () => (spotlight ? allArtworks.filter((w) => w.artistId === spotlight.id) : []),
    [spotlight, allArtworks]
  );

  const movements = useMemo(
    () => ['All', ...Array.from(new Set(artists.map((a) => a.movement))).sort()],
    [artists]
  );

  const filteredDirectory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return artists.filter((a) => {
      const matchMovement = movement === 'All' || a.movement === movement;
      const matchSearch =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q) ||
        a.movement.toLowerCase().includes(q);
      return matchMovement && matchSearch;
    });
  }, [artists, search, movement]);

  const stepSpotlight = (delta: number) => {
    if (artists.length === 0) return;
    setSelectedIndex((i) => (i + delta + artists.length) % artists.length);
  };

  return (
    <div className="watercolor-paper pb-16">
      {/* DARK EDITORIAL MASTER SPOTLIGHT — inspired by Leonardo da Vinci reference image */}
      <section className="mx-auto max-w-[1360px] px-4 pt-6 sm:px-8">
        <div className="relative overflow-hidden rounded-[28px] border border-[#2b2d26] bg-[#141512] text-[#f4efe5] shadow-2xl">
          {loading || !spotlight ? (
            <div className="flex min-h-[520px] items-center justify-center">
              <p className="font-serif text-2xl text-[#b9b2a4]">Loading master gallery…</p>
            </div>
          ) : (
            <div className="grid min-h-[540px] lg:grid-cols-12">
              {/* Left Vertical Master Selector Rail */}
              <div className="hidden max-h-[580px] flex-col gap-3 overflow-y-auto border-r border-white/10 bg-black/25 px-3 py-6 lg:col-span-1 lg:flex">
                {artists.slice(0, 12).map((a, idx) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    title={a.name}
                    aria-label={`Spotlight ${a.name}`}
                    className={`relative mx-auto h-11 w-11 shrink-0 overflow-hidden rounded-full border transition-all ${
                      idx === selectedIndex
                        ? 'scale-110 border-[#d4b36a] ring-2 ring-[#d4b36a]/40'
                        : 'border-white/15 opacity-55 hover:opacity-95'
                    }`}
                  >
                    <ArtworkVisual
                      src={a.portraitUrl}
                      alt={a.name}
                      visual={a.visual}
                      title={a.name}
                      isPortrait
                      showMonogram={!a.portraitUrl}
                      className="h-full w-full"
                    />
                  </button>
                ))}
              </div>

              {/* Center-Left Editorial Info */}
              <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="tabular-nums font-serif text-2xl text-[#d4b36a]">
                      {String(selectedIndex + 1).padStart(2, '0')} / {artists.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stepSpotlight(-1)}
                        aria-label="Previous artist"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/90 hover:bg-white/10"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepSpotlight(1)}
                        aria-label="Next artist"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/90 hover:bg-white/10"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <motion.div
                    key={spotlight.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="mt-7"
                  >
                    <p className="text-xs tracking-[0.18em] uppercase text-[#c9a863]">
                      {spotlight.movement} · {spotlight.country}
                    </p>
                    <h1 className="mt-2 font-serif text-[clamp(2.7rem,4.5vw,4.3rem)] font-medium leading-[1.03] tracking-tight text-white">
                      {spotlight.name}
                    </h1>

                    <div className="mt-6 flex flex-wrap items-center gap-6 border-y border-white/12 py-4">
                      <div>
                        <p className="text-[10.5px] uppercase tracking-[0.14em] text-white/55">{t('artists.born')}</p>
                        <p className="tabular-nums mt-0.5 font-serif text-[20px] text-white">
                          {spotlight.birthDate}
                        </p>
                        <p className="text-[11.5px] text-white/60">{spotlight.birthPlace}</p>
                      </div>
                      <span className="h-px w-8 bg-white/25" aria-hidden="true" />
                      <div>
                        <p className="text-[10.5px] uppercase tracking-[0.14em] text-white/55">{t('artists.died')}</p>
                        <p className="tabular-nums mt-0.5 font-serif text-[20px] text-white">
                          {spotlight.deathDate ?? t('artists.present')}
                        </p>
                        <p className="text-[11.5px] text-white/60">{spotlight.deathPlace ?? ''}</p>
                      </div>
                    </div>

                    <p className="mt-5 text-[14.5px] leading-relaxed text-white/78">
                      {spotlight.bio}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <Link
                        to={`/artists/${spotlight.id}`}
                        className="rounded-full bg-[#c9a863] px-5 py-2.5 text-[13px] font-medium text-[#181612] transition-colors hover:bg-[#dfc17e]"
                      >
                        {t('artists.fullBio')}
                      </Link>
                      {spotlightWorks.length > 0 && (
                        <button
                          type="button"
                          onClick={() => openViewer(spotlightWorks)}
                          className="rounded-full border border-white/25 px-5 py-2.5 text-[13px] font-medium text-white hover:bg-white/10"
                        >
                          {t('artists.view3d')}
                        </button>
                      )}
                    </div>
                  </motion.div>
                </div>

                {/* Famous Artworks horizontal thumbnail strip */}
                {spotlightWorks.length > 0 && (
                  <div className="mt-8">
                    <p className="mb-3 text-[11px] uppercase tracking-[0.14em] text-white/55">
                      {t('artists.selectedWorks')}
                    </p>
                    <div className="flex gap-3 overflow-x-auto pb-1">
                      {spotlightWorks.map((w, idx) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => openViewer(spotlightWorks, w.id)}
                          className="group w-[112px] shrink-0 text-left"
                        >
                          <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-white/20">
                            <ArtworkVisual
                              src={w.imageUrl}
                              alt={w.title}
                              visual={w.visual}
                              title={w.title}
                              className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="tabular-nums absolute bottom-1.5 left-1.5 font-serif text-lg font-medium text-[#dfc17e] drop-shadow">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          </div>
                          <p className="mt-1.5 truncate text-[12px] font-medium text-white/90">
                            {w.title}
                          </p>
                          <p className="text-[11px] text-white/55">{w.year}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Large Artist Portrait */}
              <div className="relative min-h-[380px] overflow-hidden bg-[#0e0f0d] lg:col-span-6">
                <motion.div
                  key={spotlight.id}
                  initial={{ opacity: 0.35, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.65 }}
                  className="h-full w-full"
                >
                  <ArtworkVisual
                    src={spotlight.portraitUrl}
                    alt={spotlight.name}
                    visual={spotlight.visual}
                    title={spotlight.name}
                    isPortrait
                    showMonogram={!spotlight.portraitUrl}
                    className="h-full min-h-[420px] w-full"
                  />
                </motion.div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#141512] via-[#141512]/18 to-transparent" />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* FULL 32+ ARTISTS DIRECTORY */}
      <section className="mx-auto max-w-[1360px] px-6 pt-16 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#dfd7c8] pb-5 dark:border-[#2e3129] md:flex-row md:items-end">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#53634f] dark:text-[#c9a863]">
              {t('artists.rosterKicker')}
            </p>
            <h2 className="mt-1 font-serif text-[36px] font-medium text-[#2b2823] dark:text-[#f2ede3]">
              {t('artists.ourArtists')} ({filteredDirectory.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777064] dark:text-[#a8a296]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('artists.searchPlaceholder')}
                className="w-60 rounded-full border border-[#d4cab8] bg-white/80 py-2 pl-9 pr-4 text-[13.5px] text-[#2b2823] placeholder:text-[#867f73] focus:border-[#53634f] focus:outline-none dark:border-[#393d33] dark:bg-[#1e201b] dark:text-[#f0ebe0] dark:placeholder:text-[#857f74]"
              />
            </label>
            <select
              value={movement}
              onChange={(e) => setMovement(e.target.value)}
              aria-label={t('artists.allMovements')}
              className="rounded-full border border-[#d4cab8] bg-white/80 px-4 py-2 text-[13.5px] text-[#2b2823] focus:border-[#53634f] focus:outline-none dark:border-[#393d33] dark:bg-[#1e201b] dark:text-[#f0ebe0]"
            >
              {movements.map((m) => (
                <option key={m} value={m}>
                  {m === 'All' ? t('artists.allMovements') : m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredDirectory.map((artist) => (
            <article
              key={artist.id}
              className="group overflow-hidden rounded-2xl border border-[#dfd7c8] bg-[#f8f5ee]/90 transition-shadow hover:shadow-md dark:border-[#32352c] dark:bg-[#1c1e1a]"
            >
              <Link to={`/artists/${artist.id}`} className="block">
                <div className="aspect-[4/4] overflow-hidden bg-[#ebe4d7] dark:bg-[#23251f]">
                  <ArtworkVisual
                    src={artist.portraitUrl}
                    alt={artist.name}
                    visual={artist.visual}
                    title={artist.name}
                    isPortrait
                    showMonogram={!artist.portraitUrl}
                    className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <p className="text-[11.5px] text-[#53634f] dark:text-[#c9a863]">
                    {artist.movement} · {artist.country}
                  </p>
                  <h3 className="mt-1 font-serif text-[23px] font-medium leading-tight text-[#2b2823] group-hover:text-[#53634f] dark:text-[#f0ebe0] dark:group-hover:text-[#c9a863]">
                    {artist.name}
                  </h3>
                  <p className="mt-1 text-[12px] text-[#666055] dark:text-[#a8a296]">
                    {artist.birthDate} — {artist.deathDate ?? t('artists.present')}
                  </p>
                  <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-[#575249] dark:text-[#bfb9ac]">
                    {artist.bio}
                  </p>
                </div>
              </Link>
            </article>
          ))}
        </div>

        {!loading && filteredDirectory.length === 0 && (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl text-[#666055] dark:text-[#a8a296]">{t('artists.empty')}</p>
          </div>
        )}
      </section>
    </div>
  );
}

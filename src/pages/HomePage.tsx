import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Heart } from 'lucide-react';
import { museumApi } from '../lib/api.ts';
import { useGallery } from '../context/GalleryContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { ArtworkVisual } from '../components/ArtworkVisual.tsx';
import type { Artist, Artwork, Collection } from '../types.ts';

export function HomePage() {
  const { openViewer, favoriteIds, toggleFavorite } = useGallery();
  const { t } = usePreferences();
  const [heroIdx, setHeroIdx] = useState(0);
  const [latestArtworks, setLatestArtworks] = useState<Artwork[]>([]);
  const [popularArtworks, setPopularArtworks] = useState<Artwork[]>([]);
  const [featuredArtists, setFeaturedArtists] = useState<Artist[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [allArtworks, setAllArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);

  const heroSlides = [
    {
      script: t('hero.slide1.script'),
      title: t('hero.slide1.title'),
      subtitle: t('hero.slide1.subtitle'),
      image: '/src/assets/images/hero_sunlit_window_1797934717133.jpg',
      caption: 'Sunlight in the Blue Room · Anna Ancher, 1891',
    },
    {
      script: t('hero.slide2.script'),
      title: t('hero.slide2.title'),
      subtitle: t('hero.slide2.subtitle'),
      image: '/src/assets/images/artwork_water_lilies_1797934717148.jpg',
      caption: 'Water Lilies · Claude Monet, 1906',
    },
    {
      script: t('hero.slide3.script'),
      title: t('hero.slide3.title'),
      subtitle: t('hero.slide3.subtitle'),
      image: '/src/assets/images/artwork_museum_hall_1797934719076.jpg',
      caption: 'East Gallery Exhibition Hall',
    },
  ];

  useEffect(() => {
    Promise.all([
      museumApi.listArtworks({ limit: 50 }),
      museumApi.listArtists({ featured: true, limit: 10 }),
      museumApi.listCollections(),
    ])
      .then(([artRes, artistRes, colRes]) => {
        setAllArtworks(artRes.items);
        setLatestArtworks(artRes.items.filter((a) => a.isLatest).slice(0, 4));
        setPopularArtworks(artRes.items.filter((a) => a.popular).slice(0, 4));
        setFeaturedArtists(artistRes.items.slice(0, 7));
        setCollections(colRes.slice(0, 4));
      })
      .finally(() => setLoading(false));
  }, []);

  const hero = heroSlides[heroIdx];

  return (
    <div className="watercolor-paper">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#dfd7c8] dark:border-[#2d3028]">
        <div className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[640px]">
          <motion.img
            key={hero.image}
            src={hero.image}
            alt={hero.caption}
            initial={{ opacity: 0.4, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="watercolor-hero-overlay absolute inset-0" />

          <div className="relative z-10 mx-auto flex min-h-[540px] max-w-[1360px] flex-col justify-center px-6 py-20 sm:min-h-[600px] sm:px-10 lg:min-h-[640px]">
            <motion.div
              key={`${hero.title}-${heroIdx}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl"
            >
              <p className="font-script text-[34px] leading-none text-[#53634f] dark:text-[#d8be7d] sm:text-[42px]">
                {hero.script}
              </p>
              <h1 className="mt-1 font-serif text-[clamp(3.2rem,6vw,5.1rem)] font-medium leading-[1.02] tracking-tight text-[#2b2823] dark:text-[#f6f1e6]">
                {hero.title}
              </h1>
              <p className="mt-4 max-w-md font-serif text-[21px] italic text-[#4d483f] dark:text-[#d6d0c4]">
                {hero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/collections"
                  className="inline-flex items-center gap-2 rounded-full bg-[#6d7f66] px-6 py-3 text-[13.5px] font-medium text-[#f8f5ee] shadow-sm transition-colors hover:bg-[#53634f] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
                >
                  {t('hero.explore')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => openViewer(allArtworks)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#cfc5b2] bg-[#f8f5ee]/88 px-6 py-3 text-[13.5px] font-medium text-[#2b2823] backdrop-blur-sm transition-colors hover:bg-white dark:border-white/25 dark:bg-[#191b17]/75 dark:text-[#f0ebe0] dark:hover:bg-[#232620]"
                >
                  {t('hero.enter3d')}
                </button>
              </div>
            </motion.div>

            {/* Hero slide controls */}
            <div className="mt-12 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setHeroIdx((i) => (i - 1 + heroSlides.length) % heroSlides.length)}
                  aria-label="Previous slide"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#cfc5b2] bg-[#f8f5ee]/85 text-[#2b2823] transition-colors hover:bg-white dark:border-white/25 dark:bg-[#1b1d19]/75 dark:text-[#f0ebe0] dark:hover:bg-[#292c25]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {heroSlides.map((s, idx) => (
                    <button
                      key={s.image}
                      type="button"
                      onClick={() => setHeroIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === heroIdx
                          ? 'w-6 bg-[#53634f] dark:bg-[#c9a863]'
                          : 'w-2 bg-[#b7ad9a] hover:bg-[#7c8f77] dark:bg-white/35 dark:hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setHeroIdx((i) => (i + 1) % heroSlides.length)}
                  aria-label="Next slide"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#cfc5b2] bg-[#f8f5ee]/85 text-[#2b2823] transition-colors hover:bg-white dark:border-white/25 dark:bg-[#1b1d19]/75 dark:text-[#f0ebe0] dark:hover:bg-[#292c25]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <p className="hidden text-[12.5px] font-medium tracking-wide text-[#4f4a41]/90 dark:text-[#e6dfd1]/85 sm:block">
                {hero.caption}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* LATEST ARTWORKS */}
      <section className="mx-auto max-w-[1360px] px-6 pt-16 sm:px-8">
        <div className="flex items-end justify-between gap-4 border-b border-[#dfd7c8] pb-4 dark:border-[#2e3129]">
          <div>
            <h2 className="font-serif text-[34px] font-medium text-[#2b2823] dark:text-[#f2ede3]">
              {t('home.latestTitle')}
            </h2>
            <p className="mt-1 text-[13.5px] text-[#666055] dark:text-[#a8a296]">
              {t('home.latestSub')}
            </p>
          </div>
          <Link
            to="/archives"
            className="inline-flex shrink-0 items-center gap-1.5 text-[13.5px] font-medium text-[#53634f] hover:underline dark:text-[#c9a863]"
          >
            {t('home.viewAll')}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/3] animate-pulse rounded-2xl bg-[#e9e2d4] dark:bg-[#242620]" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {latestArtworks.map((art, idx) => {
              const isFav = favoriteIds.has(art.id);
              return (
                <motion.article
                  key={art.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: idx * 0.06 }}
                  className="group"
                >
                  <div className="relative overflow-hidden rounded-2xl border border-[#dfd7c8] bg-white/60 shadow-[0_10px_30px_rgba(43,40,35,0.06)] dark:border-[#34372f] dark:bg-[#1e201b]">
                    <button
                      type="button"
                      onClick={() => openViewer(allArtworks, art.id)}
                      className="block w-full text-left"
                      aria-label={`Open ${art.title}`}
                    >
                      <ArtworkVisual
                        src={art.imageUrl}
                        alt={`${art.title} by ${art.artistName}`}
                        visual={art.visual}
                        title={art.title}
                        className="aspect-[4/3] w-full group-hover:scale-[1.03] transition-transform duration-700"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(art.id)}
                      aria-label={isFav ? t('viewer.saved') : t('viewer.favorite')}
                      className={`absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
                        isFav
                          ? 'bg-[#c96f63] text-white'
                          : 'bg-[#f8f5ee]/80 text-[#2b2823] hover:bg-white dark:bg-[#181915]/75 dark:text-[#f0ebe0]'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => openViewer(allArtworks, art.id)}
                      className="font-serif text-[20px] font-medium text-[#2b2823] hover:text-[#53634f] dark:text-[#f0ebe0] dark:hover:text-[#c9a863] transition-colors text-left"
                    >
                      {art.title}
                    </button>
                    <p className="text-[12.5px] text-[#666055] dark:text-[#a8a296]">
                      {art.artistName} · {art.year}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* FEATURED ARTISTS + EDITORIAL PULL QUOTE */}
      <section className="mx-auto max-w-[1360px] px-6 pt-20 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex items-end justify-between gap-4 border-b border-[#dfd7c8] pb-3.5 dark:border-[#2e3129]">
              <h2 className="font-serif text-[32px] font-medium text-[#2b2823] dark:text-[#f2ede3]">
                {t('home.featuredArtists')}
              </h2>
              <Link
                to="/artists"
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#53634f] hover:underline dark:text-[#c9a863]"
              >
                {t('home.allArtists')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-3 gap-5 sm:grid-cols-4 md:grid-cols-7">
              {featuredArtists.map((artist, idx) => (
                <motion.div
                  key={artist.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.04 }}
                >
                  <Link
                    to={`/artists/${artist.id}`}
                    className="group flex flex-col items-center text-center"
                  >
                    <div className="h-20 w-20 overflow-hidden rounded-full border border-[#d6ccb9] bg-[#ebe4d7] shadow-sm transition-transform duration-500 group-hover:scale-105 dark:border-[#3d4137] dark:bg-[#232620] sm:h-[88px] sm:w-[88px]">
                      <ArtworkVisual
                        src={artist.portraitUrl}
                        alt={artist.name}
                        visual={artist.visual}
                        title={artist.name}
                        isPortrait
                        showMonogram={!artist.portraitUrl}
                        className="h-full w-full"
                      />
                    </div>
                    <span className="mt-2.5 font-serif text-[14.5px] font-medium leading-tight text-[#2b2823] group-hover:text-[#53634f] dark:text-[#ede7db] dark:group-hover:text-[#c9a863]">
                      {artist.name}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l lg:border-[#dfd7c8] lg:pl-10 dark:lg:border-[#2e3129]">
            <blockquote className="font-script text-[31px] leading-[1.3] text-[#4d483f] dark:text-[#e6dfd1]">
              {t('home.quote')}
            </blockquote>
            <p className="mt-3 text-[12.5px] tracking-wide text-[#666055] dark:text-[#a8a296]">
              — Thomas Merton
            </p>
          </div>
        </div>
      </section>

      {/* CURATED COLLECTIONS */}
      <section className="mx-auto max-w-[1360px] px-6 pt-20 sm:px-8">
        <div className="watercolor-sage-wash overflow-hidden rounded-[28px] border border-[#dad1c1] p-7 dark:border-[#34382f] sm:p-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs tracking-[0.16em] uppercase text-[#53634f] dark:text-[#c9a863]">
                {t('home.curatedKicker')}
              </p>
              <h2 className="mt-1 font-serif text-[34px] font-medium text-[#2b2823] dark:text-[#f2ede3]">
                {t('home.exploreCollections')}
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#53634f] px-5 py-2.5 text-[13px] font-medium text-[#f8f5ee] hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
            >
              {t('home.browseCollections')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {collections.map((col) => (
              <Link
                key={col.id}
                to={`/collections/${col.slug}`}
                className="group overflow-hidden rounded-2xl border border-[#d6ccb9] bg-[#f8f5ee]/90 transition-shadow hover:shadow-md dark:border-[#3b3f35] dark:bg-[#1c1e1a]/92"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <ArtworkVisual
                    src={col.coverImageUrl}
                    alt={col.title}
                    visual={col.visual}
                    title={col.title}
                    className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-[21px] font-medium text-[#2b2823] group-hover:text-[#53634f] dark:text-[#f0ebe0] dark:group-hover:text-[#c9a863]">
                    {col.title}
                  </h3>
                  <p className="mt-0.5 text-[12.5px] text-[#666055] dark:text-[#a8a296]">
                    {col.artworkCount ?? col.artworkIds.length} {t('home.artworksCount')}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR PAINTINGS */}
      <section className="mx-auto max-w-[1360px] px-6 pt-20 sm:px-8">
        <div className="flex items-end justify-between gap-4 border-b border-[#dfd7c8] pb-4 dark:border-[#2e3129]">
          <h2 className="font-serif text-[34px] font-medium text-[#2b2823] dark:text-[#f2ede3]">
            {t('home.popularTitle')}
          </h2>
          <button
            type="button"
            onClick={() => openViewer(popularArtworks.length ? popularArtworks : allArtworks)}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#53634f] hover:underline dark:text-[#c9a863]"
          >
            {t('home.launch3d')}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {popularArtworks.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => openViewer(allArtworks, art.id)}
              className="group text-left"
            >
              <div className="aspect-[3/4] overflow-hidden rounded-2xl border border-[#dfd7c8] bg-white/60 shadow-sm dark:border-[#34372f] dark:bg-[#1e201b]">
                <ArtworkVisual
                  src={art.imageUrl}
                  alt={art.title}
                  visual={art.visual}
                  title={art.title}
                  className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <h3 className="mt-3 font-serif text-[20px] font-medium text-[#2b2823] group-hover:text-[#53634f] dark:text-[#f0ebe0] dark:group-hover:text-[#c9a863]">
                {art.title}
              </h3>
              <p className="text-[12.5px] text-[#666055] dark:text-[#a8a296]">
                {art.artistName} · {art.location}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* EDITORIAL ART HISTORY SECTION */}
      <section className="mx-auto max-w-[1360px] px-6 pt-20 sm:px-8">
        <div className="grid items-stretch gap-8 border-y border-[#dfd7c8] py-14 dark:border-[#2e3129] lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6 lg:pr-8">
            <p className="text-xs tracking-[0.16em] uppercase text-[#53634f] dark:text-[#c9a863]">
              {t('home.monographKicker')}
            </p>
            <h2 className="mt-2 font-serif text-[38px] font-medium leading-tight text-[#2b2823] dark:text-[#f2ede3]">
              {t('home.monographTitle')}
            </h2>
            <p className="mt-4 max-w-prose text-[15.5px] leading-relaxed text-[#4f4a41] dark:text-[#c9c3b6]">
              {t('home.monographBody')}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="rounded-full border border-[#cfc5b2] bg-[#f8f5ee] px-5 py-2.5 text-[13.5px] font-medium text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#3c3f35] dark:bg-[#1e201b] dark:text-[#f0ebe0] dark:hover:bg-[#292c25]"
              >
                {t('home.readMission')}
              </Link>
              <Link
                to="/shop"
                className="rounded-full bg-[#53634f] px-5 py-2.5 text-[13.5px] font-medium text-[#f8f5ee] hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
              >
                {t('home.visitShop')}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 lg:col-span-6">
            <div className="border-t border-[#d6ccb9] pt-4 dark:border-[#35382f]">
              <p className="tabular-nums font-serif text-[40px] font-medium text-[#53634f] dark:text-[#c9a863]">32</p>
              <p className="mt-1 text-[13px] font-medium text-[#2b2823] dark:text-[#f0ebe0]">{t('home.statArtists')}</p>
              <p className="mt-1 text-[12px] text-[#666055] dark:text-[#a8a296]">{t('home.statArtistsSub')}</p>
            </div>
            <div className="border-t border-[#d6ccb9] pt-4 dark:border-[#35382f]">
              <p className="tabular-nums font-serif text-[40px] font-medium text-[#53634f] dark:text-[#c9a863]">9</p>
              <p className="mt-1 text-[13px] font-medium text-[#2b2823] dark:text-[#f0ebe0]">{t('home.statCollections')}</p>
              <p className="mt-1 text-[12px] text-[#666055] dark:text-[#a8a296]">{t('home.statCollectionsSub')}</p>
            </div>
            <div className="border-t border-[#d6ccb9] pt-4 dark:border-[#35382f]">
              <p className="tabular-nums font-serif text-[40px] font-medium text-[#53634f] dark:text-[#c9a863]">600+</p>
              <p className="mt-1 text-[13px] font-medium text-[#2b2823] dark:text-[#f0ebe0]">{t('home.statYears')}</p>
              <p className="mt-1 text-[12px] text-[#666055] dark:text-[#a8a296]">{t('home.statYearsSub')}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

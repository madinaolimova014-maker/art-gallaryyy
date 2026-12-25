import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  Info,
  Minimize2,
  Share2,
  UserRound,
  X,
} from 'lucide-react';
import { useGallery } from '../context/GalleryContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { ArtworkVisual } from './ArtworkVisual.tsx';
import type { Artwork } from '../types.ts';

const MUSEUM_HALL_BG = '/src/assets/images/artwork_museum_hall_1797934719076.jpg';

interface ArtworkCarousel3DProps {
  /** If embedded directly on the /gallery route, runs inline instead of modal overlay */
  embedded?: boolean;
  initialArtworks?: Artwork[];
}

/**
 * Immersive 3D Museum Artwork Carousel inspired closely by reference image 3:
 * - Layered perspective exhibition room backdrop
 * - Central dominant artwork flanked horizontally by receding angled artworks
 * - Top floating glass browser bar
 * - Left vertical floating toolbar
 * - Bottom floating glass artist information card
 * - Slide-over curatorial information panel & fullscreen mode
 */
export function ArtworkCarousel3D({ embedded = false, initialArtworks }: ArtworkCarousel3DProps) {
  const navigate = useNavigate();
  const {
    viewer,
    allArtworks,
    artists,
    favoriteIds,
    closeViewer,
    setViewerIndex,
    toggleFavorite,
    notify,
  } = useGallery();
  const { t } = usePreferences();

  const [localIndex, setLocalIndex] = useState(0);
  const [infoOpen, setInfoOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const items = embedded ? (initialArtworks?.length ? initialArtworks : allArtworks) : viewer.artworks;
  const activeIndex = embedded ? localIndex : viewer.activeIndex;
  const isOpen = embedded ? items.length > 0 : viewer.open && items.length > 0;

  const current = items[activeIndex] ?? items[0];
  const artist = current ? artists.find((a) => a.id === current.artistId) : undefined;
  const isFav = current ? favoriteIds.has(current.id) : false;

  const setIndex = (next: number) => {
    const len = items.length;
    if (len === 0) return;
    const wrapped = ((next % len) + len) % len;
    if (embedded) {
      setLocalIndex(wrapped);
    } else {
      setViewerIndex(wrapped);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setIndex(activeIndex - 1);
      if (e.key === 'ArrowRight') setIndex(activeIndex + 1);
      if (e.key === 'f' || e.key === 'F') setExpanded((v) => !v);
      if (e.key === 'Escape') {
        if (expanded) setExpanded(false);
        else if (infoOpen) setInfoOpen(false);
        else if (!embedded) closeViewer();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!isOpen || !current) return null;

  const related = items
    .filter((w) => w.id !== current.id && (w.movement === current.movement || w.artistId === current.artistId))
    .slice(0, 4);

  const handleShare = async () => {
    const url = `${window.location.origin}/gallery?artwork=${encodeURIComponent(current.slug)}`;
    try {
      await navigator.clipboard.writeText(url);
      notify('Artwork exhibition link copied to clipboard.', 'success');
    } catch {
      notify('Share URL prepared in your browser address bar.', 'info');
    }
  };

  const handleGoArtist = () => {
    if (!embedded) closeViewer();
    navigate(`/artists/${current.artistId}`);
  };

  const containerClass = embedded
    ? 'relative min-h-[calc(100vh-72px)] w-full overflow-hidden'
    : 'fixed inset-0 z-[80] overflow-hidden';

  return (
    <AnimatePresence>
      <motion.div
        key="carousel-3d-root"
        initial={embedded ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className={containerClass}
        role={embedded ? 'region' : 'dialog'}
        aria-modal={!embedded}
        aria-label="Immersive 3D Museum Artwork Viewer"
      >
        {/* Blurred architectural museum exhibition hall backdrop */}
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{ backgroundImage: `url(${MUSEUM_HALL_BG})` }}
        />
        <div className="absolute inset-0 bg-[#231f1b]/42 backdrop-blur-[7px]" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 62% at 50% 48%, rgba(255,250,240,0.08) 0%, rgba(16,14,12,0.52) 100%)',
          }}
        />

        {/* Top floating glass browser-style bar */}
        <div className="relative z-30 flex items-center justify-center px-4 pt-5 sm:px-8">
          <div className="glass-panel flex w-full max-w-[780px] items-center justify-between gap-2 rounded-full px-3 py-2 text-white/95 sm:px-4">
            <div className="flex items-center gap-1.5">
              {!embedded && (
                <button
                  type="button"
                  onClick={closeViewer}
                  aria-label="Close gallery viewer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIndex(activeIndex - 1)}
                aria-label="Previous artwork"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/25"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex(activeIndex + 1)}
                aria-label="Next artwork"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/25"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-black/22 px-4 py-1.5 text-[12.5px] tracking-wide text-white/92">
              <span className="hidden opacity-70 sm:inline">ArtMuseum.org</span>
              <span className="hidden opacity-45 sm:inline">/</span>
              <span className="truncate font-medium">{current.title}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setInfoOpen((v) => !v)}
                aria-label="Toggle artwork details"
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                  infoOpen ? 'bg-white text-[#2b2823]' : 'bg-white/10 text-white hover:bg-white/25'
                }`}
              >
                <Info className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share artwork"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/25"
              >
                <Share2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-label={expanded ? 'Exit fullscreen view' : 'Expand artwork fullscreen'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/25"
              >
                {expanded ? <Minimize2 className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Left floating vertical glass toolbar */}
        <div className="absolute left-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-2.5 rounded-full p-2 glass-panel sm:flex md:left-8">
          <button
            type="button"
            onClick={() => toggleFavorite(current.id)}
            aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
            title={isFav ? 'Remove from favorites' : 'Save to favorites'}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              isFav
                ? 'bg-[#c96f63] text-white'
                : 'bg-white/10 text-white hover:bg-white/25'
            }`}
          >
            <Heart className={`h-[18px] w-[18px] ${isFav ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Copy link"
            title="Share artwork"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25"
          >
            <Share2 className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => setInfoOpen((v) => !v)}
            aria-label="Artwork curatorial details"
            title="Artwork details"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              infoOpen ? 'bg-white text-[#2b2823]' : 'bg-white/10 text-white hover:bg-white/25'
            }`}
          >
            <Info className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={handleGoArtist}
            aria-label="Open artist profile"
            title="View artist profile"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25"
          >
            <UserRound className="h-[18px] w-[18px]" />
          </button>
        </div>

        {/* Main 3D Perspective Stage */}
        <div className="perspective-stage relative z-20 flex h-[540px] w-full items-center justify-center px-4 sm:h-[580px] lg:h-[600px]">
          <div className="preserve-3d relative flex h-full w-full max-w-[1220px] items-center justify-center">
            {items.map((art, i) => {
              const len = items.length;
              let offset = i - activeIndex;
              if (offset > len / 2) offset -= len;
              if (offset < -len / 2) offset += len;

              // Only render visible neighborhood for crisp 60fps performance
              if (Math.abs(offset) > 3) return null;

              const isCenter = offset === 0;
              const abs = Math.abs(offset);
              const translateX = offset === 0 ? 0 : offset * (abs === 1 ? 235 : abs === 2 ? 195 : 175);
              const translateZ = offset === 0 ? 40 : -abs * 150;
              const rotateY = offset === 0 ? 0 : offset > 0 ? -Math.min(24, abs * 11) : Math.min(24, abs * 11);
              const scale = offset === 0 ? 1 : abs === 1 ? 0.80 : abs === 2 ? 0.65 : 0.52;
              const opacity = offset === 0 ? 1 : abs === 1 ? 0.90 : abs === 2 ? 0.68 : 0.36;

              return (
                <motion.button
                  key={art.id}
                  type="button"
                  onClick={() => (isCenter ? setInfoOpen(true) : setIndex(i))}
                  aria-label={isCenter ? `Inspect ${art.title}` : `View ${art.title}`}
                  initial={false}
                  animate={{
                    x: translateX,
                    z: translateZ,
                    rotateY,
                    scale,
                    opacity,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 185,
                    damping: 26,
                    mass: 0.9,
                  }}
                  style={{
                    zIndex: 20 - abs,
                    transformStyle: 'preserve-3d',
                  }}
                  className={`group absolute overflow-hidden rounded-[22px] border text-left shadow-[0_30px_70px_rgba(0,0,0,0.48)] focus:outline-none ${
                    isCenter
                      ? 'h-[430px] w-[320px] border-white/35 sm:h-[470px] sm:w-[390px] md:h-[490px] md:w-[430px]'
                      : 'h-[370px] w-[250px] border-white/20 sm:h-[410px] sm:w-[300px] md:h-[430px] md:w-[320px]'
                  }`}
                >
                  <ArtworkVisual
                    src={art.imageUrl}
                    alt={`${art.title} by ${art.artistName}`}
                    visual={art.visual}
                    title={art.title}
                    className="h-full w-full"
                    cropZoom={Boolean(art.imageUrl?.includes('starry_night'))}
                  />

                  {/* Top floating pills on center card */}
                  {isCenter && (
                    <div className="pointer-events-none absolute inset-x-3.5 top-3.5 flex items-center justify-between">
                      <span className="rounded-full bg-black/38 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
                        {art.yearDisplay}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/22 px-3 py-1 text-[11.5px] font-medium text-white backdrop-blur-md">
                        <Expand className="h-3 w-3" />
                        {t('viewer.details')}
                      </span>
                    </div>
                  )}

                  {/* Rich bottom frosted caption overlay on center artwork */}
                  {isCenter && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/88 via-black/62 to-transparent p-5 pt-14 text-white">
                      <div className="flex items-baseline justify-between gap-3">
                        <h2 className="font-serif text-[26px] font-medium leading-tight tracking-tight">
                          {art.title}
                        </h2>
                        <span className="shrink-0 text-[11.5px] text-white/75">{art.year}</span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 font-serif text-[14.5px] italic leading-snug text-white/88">
                        “{art.quote || art.description}”
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11.5px] text-white/72">
                        <span>{art.medium}</span>
                        <span aria-hidden="true">·</span>
                        <span>{art.dimensions}</span>
                      </div>
                    </div>
                  )}

                  {!isCenter && (
                    <div className="absolute inset-0 bg-black/14 transition-colors group-hover:bg-black/0" />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Bottom Floating Glass Artist Card + Progress Indicator */}
        <div className="relative z-30 flex flex-col items-center gap-3 px-4 pb-6">
          <div className="glass-panel flex w-full max-w-[440px] items-center justify-between gap-3 rounded-full px-3 py-2 text-white">
            <button
              type="button"
              onClick={() => setIndex(activeIndex - 1)}
              aria-label="Previous masterpiece"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/12 transition-colors hover:bg-white/26"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleGoArtist}
              className="flex min-w-0 flex-1 items-center gap-3 text-left transition-opacity hover:opacity-85"
            >
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white/40">
                <ArtworkVisual
                  src={artist?.portraitUrl}
                  alt={current.artistName}
                  visual={artist?.visual ?? current.visual}
                  title={current.artistName}
                  isPortrait
                  showMonogram={!artist?.portraitUrl}
                  className="h-full w-full"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-serif text-[18px] font-medium leading-tight">
                  {current.artistName}
                </p>
                <p className="truncate text-[11.5px] text-white/76">
                  {artist
                    ? `${artist.birthDate} — ${artist.deathDate ?? 'Present'} · ${artist.country}`
                    : current.country}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label="Open artwork details"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/12 transition-colors hover:bg-white/26"
            >
              <Info className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setIndex(activeIndex + 1)}
              aria-label="Next masterpiece"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/12 transition-colors hover:bg-white/26"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Progress indicator */}
          <div className="flex items-center gap-1.5" aria-label="Carousel position">
            {items.slice(0, Math.min(items.length, 10)).map((w, idx) => {
              const isCurrentDot = activeIndex % Math.min(items.length, 10) === idx;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setIndex(idx)}
                  aria-label={`Jump to ${w.title}`}
                  className={`h-1.5 rounded-full transition-all ${
                    isCurrentDot ? 'w-7 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              );
            })}
            <span className="tabular-nums ml-2 text-[11.5px] text-white/75">
              {activeIndex + 1} / {items.length}
            </span>
          </div>
        </div>

        {/* Interactive Slide-Over Curatorial Information Panel */}
        <AnimatePresence>
          {infoOpen && (
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              className="fixed inset-y-0 right-0 z-[90] flex w-full max-w-[440px] flex-col overflow-y-auto border-l border-[#d8cfbe] bg-[#f8f5ee]/98 p-6 shadow-2xl backdrop-blur-lg dark:border-[#34372e] dark:bg-[#181915]/98 sm:p-8"
              aria-label="Artwork curatorial details"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#dfd7c8] pb-4 dark:border-[#32352c]">
                <div>
                  <p className="text-xs tracking-[0.14em] uppercase text-[#666055] dark:text-[#a8a296]">
                    {current.movement} · {current.period}
                  </p>
                  <h2 className="mt-1 font-serif text-3xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                    {current.title}
                  </h2>
                  <p className="mt-0.5 text-[14px] text-[#53634f] dark:text-[#c9a863]">{current.artistName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setInfoOpen(false)}
                  aria-label="Close information panel"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d6ccb9] text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#3c3f35] dark:text-[#f0ebe0] dark:hover:bg-[#262922]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(current.id)}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium transition-colors ${
                    isFav
                      ? 'border-[#b85a4f] bg-[#f8e7e5] text-[#842f26] dark:border-[#a05248] dark:bg-[#38201d] dark:text-[#f2bbb4]'
                      : 'border-[#d6ccb9] bg-white/70 text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#3c3f35] dark:bg-[#22241f] dark:text-[#ece6da] dark:hover:bg-[#2c2f28]'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                  {isFav ? t('viewer.saved') : t('viewer.favorite')}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#d6ccb9] bg-white/70 px-4 py-2 text-[13px] font-medium text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#3c3f35] dark:bg-[#22241f] dark:text-[#ece6da] dark:hover:bg-[#2c2f28]"
                >
                  <Share2 className="h-4 w-4" />
                  {t('viewer.share')}
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="inline-flex items-center justify-center rounded-full border border-[#d6ccb9] bg-white/70 px-3.5 py-2 text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#3c3f35] dark:bg-[#22241f] dark:text-[#ece6da] dark:hover:bg-[#2c2f28]"
                  aria-label="Fullscreen artwork"
                >
                  <Expand className="h-4 w-4" />
                </button>
              </div>

              {/* Accession metadata list */}
              <dl className="mt-6 divide-y divide-[#e3dbcc] border-y border-[#e3dbcc] text-[13.5px] dark:divide-[#2f322a] dark:border-[#2f322a]">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#666055] dark:text-[#a8a296]">{t('viewer.date')}</dt>
                  <dd className="text-right font-medium text-[#2b2823] dark:text-[#f0ebe0]">{current.yearDisplay}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#666055] dark:text-[#a8a296]">{t('viewer.medium')}</dt>
                  <dd className="text-right font-medium text-[#2b2823] dark:text-[#f0ebe0]">{current.medium}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#666055] dark:text-[#a8a296]">{t('viewer.dimensions')}</dt>
                  <dd className="tabular-nums text-right font-medium text-[#2b2823] dark:text-[#f0ebe0]">{current.dimensions}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#666055] dark:text-[#a8a296]">{t('viewer.location')}</dt>
                  <dd className="text-right font-medium text-[#2b2823] dark:text-[#f0ebe0]">{current.location}</dd>
                </div>
              </dl>

              <div className="mt-6 space-y-5 text-[14.5px] leading-relaxed text-[#3e3a33] dark:text-[#d6d0c3]">
                <div>
                  <h3 className="font-serif text-xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">{t('viewer.description')}</h3>
                  <p className="mt-1.5">{current.description}</p>
                </div>
                <div>
                  <h3 className="font-serif text-xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">{t('viewer.history')}</h3>
                  <p className="mt-1.5">{current.historicalBackground}</p>
                </div>
                {current.interestingFacts.length > 0 && (
                  <div>
                    <h3 className="font-serif text-xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">{t('viewer.facts')}</h3>
                    <ul className="mt-2 space-y-2 text-[13.5px]">
                      {current.interestingFacts.map((fact, idx) => (
                        <li key={idx} className="flex gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7c8f77] dark:bg-[#c9a863]" />
                          <span>{fact}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleGoArtist}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#53634f] px-5 py-2.5 text-[13.5px] font-medium text-[#f8f5ee] transition-colors hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
              >
                <UserRound className="h-4 w-4" />
                {t('viewer.visitArtist')}
              </button>

              {related.length > 0 && (
                <div className="mt-7 border-t border-[#dfd7c8] pt-5 dark:border-[#32352c]">
                  <h3 className="font-serif text-lg font-medium text-[#2b2823] dark:text-[#f0ebe0]">{t('viewer.related')}</h3>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {related.map((rw) => {
                      const targetIdx = items.findIndex((i) => i.id === rw.id);
                      return (
                        <button
                          key={rw.id}
                          type="button"
                          onClick={() => targetIdx >= 0 && setIndex(targetIdx)}
                          className="group text-left"
                        >
                          <div className="aspect-[4/3] overflow-hidden rounded-xl border border-[#ddd4c3] dark:border-[#393d33]">
                            <ArtworkVisual
                              src={rw.imageUrl}
                              alt={rw.title}
                              visual={rw.visual}
                              title={rw.title}
                              className="h-full w-full group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                          <p className="mt-1.5 truncate text-[12.5px] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                            {rw.title}
                          </p>
                          <p className="truncate text-[11px] text-[#666055] dark:text-[#a8a296]">{rw.artistName}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Fullscreen Expanded Artwork View */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-[#0f0e0d]/96 p-5 sm:p-10"
            >
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Exit fullscreen"
                className="absolute right-6 top-6 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/25"
              >
                <Minimize2 className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => setIndex(activeIndex - 1)}
                aria-label="Previous artwork"
                className="absolute left-5 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/25 sm:inline-flex"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <button
                type="button"
                onClick={() => setIndex(activeIndex + 1)}
                aria-label="Next artwork"
                className="absolute right-5 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/25 sm:inline-flex"
              >
                <ChevronRight className="h-6 w-6" />
              </button>

              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="max-h-[76vh] w-full max-w-[920px] overflow-hidden rounded-2xl border border-white/15 shadow-2xl"
              >
                <ArtworkVisual
                  src={current.imageUrl}
                  alt={`${current.title} by ${current.artistName}`}
                  visual={current.visual}
                  title={current.title}
                  className="aspect-[4/3] max-h-[76vh] w-full"
                  cropZoom={Boolean(current.imageUrl?.includes('starry_night'))}
                />
              </motion.div>

              <div className="mt-5 text-center text-white">
                <h2 className="font-serif text-3xl font-medium">{current.title}</h2>
                <p className="mt-1 text-[13.5px] text-white/72">
                  {current.artistName} · {current.yearDisplay} · {current.medium} · {current.location}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}

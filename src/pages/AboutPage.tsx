import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext.tsx';

export function AboutPage() {
  const { t } = usePreferences();

  return (
    <div className="watercolor-paper pb-20">
      <section className="mx-auto max-w-[1160px] px-6 pt-12 sm:px-8">
        <div className="border-b border-[#dfd7c8] pb-8 dark:border-[#2e3129]">
          <p className="text-xs tracking-[0.16em] uppercase text-[#53634f] dark:text-[#c9a863]">
            {t('about.kicker')}
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2.9rem,5vw,4.5rem)] font-medium leading-[1.04] text-[#2b2823] dark:text-[#f0ebe0]">
            {t('about.title')}
          </h1>
          <p className="mt-4 max-w-2xl font-serif text-[22px] italic leading-relaxed text-[#575249] dark:text-[#a8a296]">
            {t('about.lead')}
          </p>
        </div>

        <div className="mt-12 grid items-stretch gap-10 lg:grid-cols-12">
          <div className="overflow-hidden rounded-[24px] border border-[#dad1c1] dark:border-[#2e3129] lg:col-span-6">
            <img
              src="/src/assets/images/artwork_museum_hall_1797934719076.jpg"
              alt="Sunlit digital museum gallery hall"
              className="h-full min-h-[340px] w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center space-y-5 text-[15.5px] leading-relaxed text-[#3f3b34] dark:text-[#bfb9ac] lg:col-span-6">
            <h2 className="font-serif text-3xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
              {t('about.missionTitle')}
            </h2>
            <p>{t('about.missionP1')}</p>
            <p>{t('about.missionP2')}</p>
          </div>
        </div>

        <div className="mt-16 grid gap-8 border-y border-[#dfd7c8] py-12 dark:border-[#2e3129] md:grid-cols-3">
          <div>
            <p className="text-xs tracking-[0.14em] uppercase text-[#53634f] dark:text-[#c9a863]">01</p>
            <h3 className="mt-2 font-serif text-2xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
              {t('about.pillar1')}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#575249] dark:text-[#a8a296]">
              {t('about.pillar1Desc')}
            </p>
          </div>
          <div>
            <p className="text-xs tracking-[0.14em] uppercase text-[#53634f] dark:text-[#c9a863]">02</p>
            <h3 className="mt-2 font-serif text-2xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
              {t('about.pillar2')}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#575249] dark:text-[#a8a296]">
              {t('about.pillar2Desc')}
            </p>
          </div>
          <div>
            <p className="text-xs tracking-[0.14em] uppercase text-[#53634f] dark:text-[#c9a863]">03</p>
            <h3 className="mt-2 font-serif text-2xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
              {t('about.pillar3')}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#575249] dark:text-[#a8a296]">
              {t('about.pillar3Desc')}
            </p>
          </div>
        </div>

        <div className="watercolor-sage-wash mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dad1c1] p-8 dark:border-[#2e3129]">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
              {t('about.ctaTitle')}
            </h2>
            <p className="mt-1 text-[14px] text-[#575249] dark:text-[#a8a296]">
              {t('about.ctaSub')}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 rounded-full bg-[#53634f] px-5 py-2.5 text-[13.5px] font-medium text-[#f8f5ee] hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
            >
              {t('about.open3d')}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="/api/docs"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#cfc5b2] bg-white/85 px-5 py-2.5 text-[13.5px] font-medium text-[#2b2823] hover:bg-white dark:border-[#393d33] dark:bg-[#1e201b]/90 dark:text-[#f0ebe0] dark:hover:bg-[#262922]"
            >
              {t('about.openApi')}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

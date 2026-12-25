import { Link } from 'react-router-dom';
import { usePreferences } from '../context/PreferencesContext.tsx';

export function Footer() {
  const { t } = usePreferences();

  return (
    <footer className="mt-20 border-t border-[#dfd7c8] bg-[#f1ebe0]/85 transition-colors dark:border-[#2d3028] dark:bg-[#11120f]/95">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4 sm:px-8">
        <div>
          <Link to="/" className="font-serif text-2xl font-medium tracking-tight text-[#2b2823] dark:text-[#f0ebe0]">
            {t('brand')}
          </Link>
          <p className="mt-3 max-w-xs text-[13.5px] leading-relaxed text-[#666055] dark:text-[#a7a194]">
            {t('footer.tagline')}
          </p>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#666055] dark:text-[#a7a194]">
            {t('footer.explore')}
          </h3>
          <ul className="mt-4 space-y-2.5 text-[14px] text-[#3d3932] dark:text-[#d8d2c6]">
            <li><Link to="/collections" className="hover:text-[#53634f] dark:hover:text-[#c9a863] transition-colors">{t('nav.collections')}</Link></li>
            <li><Link to="/artists" className="hover:text-[#53634f] dark:hover:text-[#c9a863] transition-colors">{t('nav.artists')}</Link></li>
            <li><Link to="/archives" className="hover:text-[#53634f] dark:hover:text-[#c9a863] transition-colors">{t('nav.archives')}</Link></li>
            <li><Link to="/gallery" className="hover:text-[#53634f] dark:hover:text-[#c9a863] transition-colors">{t('about.open3d')}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#666055] dark:text-[#a7a194]">
            {t('footer.museum')}
          </h3>
          <ul className="mt-4 space-y-2.5 text-[14px] text-[#3d3932] dark:text-[#d8d2c6]">
            <li><Link to="/about" className="hover:text-[#53634f] dark:hover:text-[#c9a863] transition-colors">{t('nav.about')}</Link></li>
            <li><Link to="/shop" className="hover:text-[#53634f] dark:hover:text-[#c9a863] transition-colors">{t('nav.shop')}</Link></li>
            <li><Link to="/cart" className="hover:text-[#53634f] dark:hover:text-[#c9a863] transition-colors">{t('cart.title')}</Link></li>
            <li>
              <a
                href="/api/docs"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#53634f] dark:hover:text-[#c9a863] transition-colors"
              >
                {t('footer.apiDocs')}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#666055] dark:text-[#a7a194]">
            {t('footer.hours')}
          </h3>
          <p className="mt-4 text-[14px] leading-relaxed text-[#3d3932] dark:text-[#d8d2c6]">
            {t('footer.hoursText')}
            <br />
            {t('footer.freeAccess')}
          </p>
          <p className="mt-3 text-[13px] text-[#666055] dark:text-[#a7a194]">
            desk@artmuseum.org
          </p>
        </div>
      </div>

      <div className="border-t border-[#dfd7c8] dark:border-[#2a2d26]">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-2 px-6 py-5 text-[12.5px] text-[#666055] dark:text-[#9c968a] sm:flex-row sm:px-8">
          <p>© {new Date().getFullYear()} {t('footer.rights')}</p>
          <p>EN · UZ · RU · ES · DE · FR</p>
        </div>
      </div>
    </footer>
  );
}

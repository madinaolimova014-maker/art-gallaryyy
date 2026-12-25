import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, Globe, Menu, Moon, ShoppingBag, Sun, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useGallery } from '../context/GalleryContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { LANGUAGES } from '../lib/i18n.ts';

export function Navbar() {
  const { user } = useAuth();
  const { cart } = useGallery();
  const { theme, language, toggleTheme, setLanguage, t } = usePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const currentLang = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  const navLinks = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/collections', label: t('nav.collections') },
    { to: '/artists', label: t('nav.artists') },
    { to: '/archives', label: t('nav.archives') },
    { to: '/shop', label: t('nav.shop') },
    { to: '/about', label: t('nav.about') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#dfd7c8]/90 bg-[#f8f5ee]/92 backdrop-blur-md transition-colors dark:border-[#30332b] dark:bg-[#141512]/92">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[#2b2823] transition-opacity hover:opacity-80 dark:text-[#f0ebe0]"
        >
          <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden="true">
            <circle cx="16" cy="16" r="14.5" fill="#ebe4d5" stroke="#c7bba6" strokeWidth="1.2" className="dark:fill-[#262922] dark:stroke-[#4a4e42]" />
            <circle cx="12" cy="12" r="3" fill="#7c8f77" />
            <circle cx="20" cy="13" r="2.6" fill="#7893ab" />
            <circle cx="16" cy="20.5" r="2.6" fill="#c79e59" />
            <circle cx="10.5" cy="19" r="1.9" fill="#9e5c50" />
          </svg>
          <span className="font-serif text-[23px] font-medium tracking-tight">
            {t('brand')}
          </span>
        </Link>

        {/* Clean Typography Nav Links */}
        <nav className="hidden items-center gap-5 xl:gap-6 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `relative shrink-0 whitespace-nowrap py-1 text-[13.5px] font-medium tracking-[0.02em] transition-colors ${
                  isActive
                    ? 'text-[#2b2823] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#53634f] dark:text-[#f3eee4] dark:after:bg-[#c9a863]'
                    : 'text-[#666055] hover:text-[#2b2823] dark:text-[#a8a296] dark:hover:text-[#f0ebe0]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          {user?.role === 'ADMIN' && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `relative shrink-0 whitespace-nowrap py-1 text-[13.5px] font-medium tracking-[0.02em] transition-colors ${
                  isActive
                    ? 'text-[#53634f] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#53634f] dark:text-[#c9a863] dark:after:bg-[#c9a863]'
                    : 'text-[#53634f]/85 hover:text-[#53634f] dark:text-[#c9a863]/85 dark:hover:text-[#e1c685]'
                }`
              }
            >
              {t('nav.admin')}
            </NavLink>
          )}
        </nav>

        {/* Controls: Language, Dark Mode, Cart, Profile / Sign In */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {/* Language Dropdown */}
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              aria-label={t('lang.label')}
              aria-expanded={langOpen}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#d6ccb9] bg-[#f4efe5]/90 px-2.5 text-[12px] font-medium text-[#2b2823] transition-colors hover:bg-[#ebe3d4] dark:border-[#393d33] dark:bg-[#1f211c] dark:text-[#ece6da] dark:hover:bg-[#2a2d26]"
            >
              <Globe className="h-3.5 w-3.5 opacity-80" strokeWidth={1.7} />
              <span>{currentLang.short}</span>
              <ChevronDown className="h-3 w-3 opacity-70" />
            </button>

            {langOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-40 overflow-hidden rounded-2xl border border-[#d6ccb9] bg-[#f8f5ee] py-1.5 shadow-xl dark:border-[#35382f] dark:bg-[#1d1f1a]"
              >
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setLanguage(lang.code);
                      setLangOpen(false);
                    }}
                    className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-[13px] transition-colors ${
                      lang.code === language
                        ? 'bg-[#e6dfd1] font-semibold text-[#2b2823] dark:bg-[#2d3228] dark:text-[#e6ca86]'
                        : 'text-[#4d483f] hover:bg-[#efe9dc] dark:text-[#c7c1b4] dark:hover:bg-[#262a23]'
                    }`}
                  >
                    <span>{lang.label}</span>
                    <span className="text-[11px] opacity-60">{lang.short}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t('theme.light') : t('theme.dark')}
            title={theme === 'dark' ? t('theme.light') : t('theme.dark')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d6ccb9] bg-[#f4efe5]/90 text-[#2b2823] transition-colors hover:bg-[#ebe3d4] dark:border-[#393d33] dark:bg-[#1f211c] dark:text-[#e6ca86] dark:hover:bg-[#2a2d26]"
          >
            {theme === 'dark' ? <Sun className="h-[17px] w-[17px]" strokeWidth={1.7} /> : <Moon className="h-[17px] w-[17px]" strokeWidth={1.7} />}
          </button>

          {/* Cart */}
          <Link
            to="/cart"
            aria-label={`Shopping cart, ${cart.totalItems} items`}
            className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#2b2823] transition-colors hover:bg-[#ebe4d5] dark:text-[#ece6da] dark:hover:bg-[#272a23]"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
            {cart.totalItems > 0 && (
              <span className="tabular-nums absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#53634f] px-1 text-[10px] font-semibold text-white dark:bg-[#c9a863] dark:text-[#181612]">
                {cart.totalItems}
              </span>
            )}
          </Link>

          {/* Profile / Sign In */}
          {user ? (
            <Link
              to="/profile"
              className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#d6ccb9] bg-[#f4efe5] px-3 text-[12.5px] font-medium text-[#2b2823] transition-colors hover:bg-[#ebe3d4] dark:border-[#393d33] dark:bg-[#1f211c] dark:text-[#f0ebe0] dark:hover:bg-[#2a2d26]"
            >
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold text-white"
                style={{ backgroundColor: user.avatarPalette?.[0] ?? '#53634f' }}
              >
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden max-w-[96px] truncate sm:inline">{user.name}</span>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#53634f] px-3.5 text-[12.5px] font-medium text-[#f8f5ee] transition-colors hover:bg-[#435140] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
            >
              <UserIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">{t('nav.signIn')}</span>
            </Link>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#2b2823] transition-colors hover:bg-[#ebe4d5] dark:text-[#f0ebe0] dark:hover:bg-[#272a23] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#dfd7c8] bg-[#f8f5ee] px-6 py-4 dark:border-[#30332b] dark:bg-[#141512] lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#ebe4d5] text-[#2b2823] dark:bg-[#262a22] dark:text-[#f0ebe0]'
                      : 'text-[#666055] hover:bg-[#f2ece0] dark:text-[#a8a296] dark:hover:bg-[#1f211c]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            {user?.role === 'ADMIN' && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-[#53634f] hover:bg-[#dfe5db] dark:text-[#c9a863] dark:hover:bg-[#242820]"
              >
                {t('nav.adminDashboard')}
              </NavLink>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

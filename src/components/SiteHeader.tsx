import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';

interface SiteHeaderProps {
  logoText: string;
}

const NAV_ITEMS = [
  { id: 'home', fr: 'Accueil', en: 'Home' },
  { id: 'about', fr: 'À propos', en: 'About' },
  { id: 'work', fr: 'Projets', en: 'Projects' },
  { id: 'photography', fr: 'Photographie', en: 'Photography' },
  { id: 'film', fr: 'Films', en: 'Films' },
  { id: 'community', fr: 'Communauté', en: 'Community' },
  { id: 'portfolios', fr: 'Portfolios', en: 'Portfolios' },
  { id: 'contact', fr: 'Contact', en: 'Contact' },
] as const;

export const SiteHeader: React.FC<SiteHeaderProps> = ({ logoText }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { locale, setLocale } = useLocale();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const getHref = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#f7f5f1]/90 backdrop-blur border-b border-black/10">
      <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="canva-text serif text-xl tracking-tight font-medium text-[#141414]">
          {logoText}
        </Link>

        <ul className="hidden md:flex items-center gap-6 text-sm font-normal">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              {isHome ? (
                <a href={getHref(item.id)} className="nav-link transition-colors">
                  {locale === 'fr' ? item.fr : item.en}
                </a>
              ) : (
                <Link to={`/#${item.id}`} className="nav-link transition-colors">
                  {locale === 'fr' ? item.fr : item.en}
                </Link>
              )}
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          {/* Bilingual Switcher FR | EN */}
          <div
            className="inline-flex items-center border border-black/15 text-xs bg-white/60"
            role="group"
            aria-label={locale === 'fr' ? 'Langue' : 'Language'}
          >
            <button
              type="button"
              onClick={() => setLocale('fr')}
              className={`px-2 py-1 transition-colors ${
                locale === 'fr'
                  ? 'bg-[#141414] text-white font-medium'
                  : 'text-[#141414]/70 hover:text-[#141414]'
              }`}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => setLocale('en')}
              className={`px-2 py-1 transition-colors ${
                locale === 'en'
                  ? 'bg-[#141414] text-white font-medium'
                  : 'text-[#141414]/70 hover:text-[#141414]'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#141414]"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-black/10 px-6 py-4 flex flex-col gap-3 text-sm bg-[#f7f5f1]">
          {NAV_ITEMS.map((item) =>
            isHome ? (
              <a
                key={item.id}
                href={getHref(item.id)}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1"
              >
                {locale === 'fr' ? item.fr : item.en}
              </a>
            ) : (
              <Link
                key={item.id}
                to={`/#${item.id}`}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1"
              >
                {locale === 'fr' ? item.fr : item.en}
              </Link>
            )
          )}
        </div>
      )}
    </header>
  );
};

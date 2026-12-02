import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '../../shared/components/BrandLogo';
import { getAppHref, getSiteRoute, SUPPORTED_LANGS, type UiLang } from '../../shared/config/urls';
import { BRAND_NAME, TRANSLATIONS } from '../../shared/i18n/translations';

interface SiteHeaderProps {
  lang: UiLang;
  onNavigate: (path: string) => void;
  onSwitchLang: (nextLang: UiLang) => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ lang, onNavigate, onSwitchLang }) => {
  const t = TRANSLATIONS[lang];
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { label: t.nav.features, href: `${getSiteRoute(lang)}#features` },
    { label: t.nav.commitment, href: `${getSiteRoute(lang)}#commitment` },
    { label: t.nav.install, href: `${getSiteRoute(lang)}#install` },
    { label: t.nav.sources, href: getSiteRoute(lang, 'sources'), route: getSiteRoute(lang, 'sources') },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, route?: string) => {
    setMenuOpen(false);
    if (route) {
      e.preventDefault();
      onNavigate(route);
      return;
    }
    if (href.includes('#')) {
      const [base, hash] = href.split('#');
      if (window.location.pathname === base) {
        e.preventDefault();
        const el = document.getElementById(hash);
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E1D6] bg-[#F9F8F4]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:gap-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href={getSiteRoute(lang)}
          onClick={(e) => {
            e.preventDefault();
            setMenuOpen(false);
            onNavigate(getSiteRoute(lang));
          }}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#14513E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14513E]"
        >
          <BrandLogo size={44} alt={BRAND_NAME[lang]} />
          <span className="font-display text-xl font-semibold">{BRAND_NAME[lang]}</span>
        </a>

        {/* Zone 2: 4 single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6B6F6B]" aria-label="Main">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href, item.route)}
              className="hover:text-[#14513E] transition-colors whitespace-nowrap shrink-0 py-2"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Language switch + primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="flex items-center rounded-xl border border-[#E5E1D6] bg-[#F2EFE8] p-0.5"
            role="group"
            aria-label="Language"
          >
            {SUPPORTED_LANGS.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onSwitchLang(code)}
                className={`min-h-[36px] px-2.5 text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0 ${
                  lang === code
                    ? 'bg-[#FFFFFF] text-[#14513E] shadow-xs'
                    : 'text-[#6B6F6B] hover:text-[#1B1F1D]'
                }`}
                aria-pressed={lang === code}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <a
            href={getAppHref(lang)}
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-[#14513E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F3E2F] transition-colors whitespace-nowrap shrink-0"
          >
            {t.nav.openApp}
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E5E1D6] bg-white text-[#1B1F1D]"
            aria-label={t.nav.menu}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#E5E1D6] bg-[#FFFFFF] px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href, item.route)}
              className="flex min-h-[44px] items-center text-sm font-medium text-[#1B1F1D] hover:text-[#14513E]"
            >
              {item.label}
            </a>
          ))}
          <a
            href={getSiteRoute(lang, 'support')}
            onClick={(e) => handleLinkClick(e, getSiteRoute(lang, 'support'), getSiteRoute(lang, 'support'))}
            className="flex min-h-[44px] items-center text-sm font-medium text-[#1B1F1D] hover:text-[#14513E]"
          >
            {t.nav.support}
          </a>
          <a
            href={getAppHref(lang)}
            className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-2xl bg-[#14513E] px-4 py-2.5 text-sm font-semibold text-white"
          >
            {t.nav.openApp}
          </a>
        </div>
      )}
    </header>
  );
};

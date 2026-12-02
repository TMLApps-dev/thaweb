import React, { useEffect, useState } from 'react';
import { ChevronDown, Smartphone, ShieldCheck, BookOpen, Volume2, ArrowDownUp, Languages, BookMarked } from 'lucide-react';
import { BrandLogo } from '../shared/components/BrandLogo';
import { FEATURE_FLAGS } from '../shared/config/flags';
import { getAppHref, getSiteRoute, type UiLang } from '../shared/config/urls';
import { BRAND_NAME, detectBrowserLang, isRtl, TRANSLATIONS } from '../shared/i18n/translations';
import { HeroPhoneMockup } from './components/HeroPhoneMockup';
import { SiteHeader } from './components/SiteHeader';
import { SubPages, type SiteSubpage } from './components/SubPages';

const FEATURE_ICONS = [BookOpen, Languages, Volume2, ArrowDownUp, BookMarked, ShieldCheck];

function parseSiteLocation(pathname?: string): { lang: UiLang; subpage: SiteSubpage | null } {
  const path = pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/fr/');
  const match = path.match(/^\/(fr|ar|en)(?:\/([a-z-]+))?\/?$/);
  if (!match) {
    return { lang: typeof window !== 'undefined' ? detectBrowserLang() : 'fr', subpage: null };
  }
  const lang = match[1] as UiLang;
  const sub = match[2] as SiteSubpage | undefined;
  const validSubs: SiteSubpage[] = ['sources', 'privacy', 'terms', 'support', 'contact'];
  return {
    lang,
    subpage: sub && validSubs.includes(sub) ? sub : null,
  };
}

interface SiteRootProps {
  initialPath?: string;
}

export const SiteRoot: React.FC<SiteRootProps> = ({ initialPath }) => {
  const [{ lang, subpage }, setRouteState] = useState(() => parseSiteLocation(initialPath));
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const t = TRANSLATIONS[lang];
  const rtl = isRtl(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    document.title = subpage ? t.meta.subpages[subpage].title : t.meta.title;
  }, [lang, rtl, subpage, t.meta]);

  useEffect(() => {
    const onPopState = () => setRouteState(parseSiteLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setRouteState(parseSiteLocation());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchLang = (nextLang: UiLang) => {
    const target = subpage ? getSiteRoute(nextLang, subpage) : getSiteRoute(nextLang);
    navigate(target);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F4] text-[#1B1F1D]" dir={rtl ? 'rtl' : 'ltr'}>
      <SiteHeader lang={lang} onNavigate={navigate} onSwitchLang={switchLang} />

      {subpage ? (
        <div className="flex-1">
          <SubPages lang={lang} page={subpage} onNavigate={navigate} />
        </div>
      ) : (
        <main className="flex-1">
          {/* Hero Section: visible above fold on mobile and desktop */}
          <section className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pt-14 sm:pb-20">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7 space-y-6">
                <h1
                  className="font-display font-semibold tracking-tight text-[#14513E] leading-[1.14]"
                  style={{ fontSize: 'clamp(1.95rem, 3.6vw, 3.25rem)', textWrap: 'balance' }}
                >
                  {t.hero.title}
                </h1>
                <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[#6B6F6B]">
                  {t.hero.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={getAppHref(lang)}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#14513E] px-6 py-3 text-base font-semibold text-white hover:bg-[#0F3E2F] transition-colors whitespace-nowrap"
                  >
                    {t.hero.primaryCta}
                  </a>
                  <a
                    href="#features"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#E5E1D6] bg-white px-5 py-3 text-base font-medium text-[#1B1F1D] hover:bg-[#F2EFE8] transition-colors whitespace-nowrap"
                  >
                    {t.hero.secondaryCta}
                  </a>
                </div>

                {/* Unboxed reassurance metadata line (zero pill boxes) */}
                <p className="text-xs sm:text-sm font-medium text-[#6B6F6B] pt-1">
                  {t.hero.reassurance}
                </p>
              </div>

              <div className="lg:col-span-5 flex justify-center">
                <HeroPhoneMockup lang={lang} />
              </div>
            </div>
          </section>

          {/* 6 Features Grid */}
          <section id="features" className="border-t border-[#E5E1D6] bg-white py-14 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="max-w-2xl space-y-3 mb-10">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1F1D]">
                  {t.features.heading}
                </h2>
                <p className="text-base leading-relaxed text-[#6B6F6B]">{t.features.subheading}</p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {t.features.items.map((feat, i) => {
                  const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length];
                  return (
                    <article
                      key={feat.title}
                      className="rounded-3xl border border-[#E5E1D6] bg-[#F9F8F4] p-6 space-y-3"
                    >
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E3EAE5] text-[#14513E]">
                        <Icon size={20} />
                      </div>
                      <h3 className="text-lg font-semibold text-[#1B1F1D]">{feat.title}</h3>
                      <p className="text-sm leading-relaxed text-[#6B6F6B]">{feat.desc}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Commitment Band */}
          <section id="commitment" className="border-t border-[#E5E1D6] bg-[#F2EFE8]/60 py-14 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14513E] mb-8">
                {t.commitment.heading}
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {t.commitment.items.map((item, idx) => (
                  <div
                    key={item.title}
                    className="rounded-3xl border border-[#E5E1D6] bg-white p-6 space-y-2"
                  >
                    <p className="text-xs font-semibold text-[#B08A3E] tabular-nums">
                      0{idx + 1}.
                    </p>
                    <h3 className="text-base font-semibold text-[#1B1F1D]">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-[#6B6F6B]">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Install Steps (No Google Play badge until published) */}
          <section id="install" className="border-t border-[#E5E1D6] bg-white py-14 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="max-w-2xl space-y-3 mb-10">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1F1D]">
                  {t.install.heading}
                </h2>
                <p className="text-base leading-relaxed text-[#6B6F6B]">{t.install.subheading}</p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {t.install.steps.map((group) => (
                  <div
                    key={group.platform}
                    className="rounded-3xl border border-[#E5E1D6] bg-[#F9F8F4] p-6 space-y-4"
                  >
                    <div className="flex items-center gap-2.5 text-[#14513E]">
                      <Smartphone size={18} />
                      <h3 className="text-base font-semibold text-[#1B1F1D]">{group.platform}</h3>
                    </div>
                    <ol className="space-y-2.5 text-sm text-[#6B6F6B]">
                      {group.steps.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E3EAE5] text-xs font-semibold text-[#14513E] tabular-nums">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <a
                  href={getAppHref(lang)}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#14513E] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0F3E2F] transition-colors"
                >
                  {t.install.ctaButton}
                </a>
              </div>
            </div>
          </section>

          {/* Short FAQ */}
          <section className="border-t border-[#E5E1D6] bg-[#F9F8F4] py-14 sm:py-20">
            <div className="mx-auto max-w-3xl px-4 sm:px-6">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1F1D] mb-8">
                {t.faq.heading}
              </h2>
              <div className="divide-y divide-[#E5E1D6] rounded-3xl border border-[#E5E1D6] bg-white">
                {t.faq.items.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="flex w-full min-h-[56px] items-center justify-between gap-4 px-6 py-4 text-start text-base font-semibold text-[#1B1F1D]"
                        aria-expanded={isOpen}
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          size={18}
                          className={`shrink-0 text-[#6B6F6B] transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-5 text-sm leading-relaxed text-[#6B6F6B]">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Quiet Footer */}
      <footer className="border-t border-[#E5E1D6] bg-white py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo size={52} alt={BRAND_NAME[lang]} />
            <div>
              <p className="font-display text-base font-semibold text-[#14513E]">
                {BRAND_NAME[lang]}
              </p>
              <p className="text-xs text-[#6B6F6B]">{t.footer.tagline}</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#6B6F6B]">
            <a
              href={getSiteRoute(lang, 'sources')}
              onClick={(e) => {
                e.preventDefault();
                navigate(getSiteRoute(lang, 'sources'));
              }}
              className="hover:text-[#14513E] py-1"
            >
              {t.footer.sources}
            </a>
            {FEATURE_FLAGS.donations.enabled && (
              <a
                href={getSiteRoute(lang, 'support')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(getSiteRoute(lang, 'support'));
                }}
                className="hover:text-[#14513E] py-1"
              >
                {t.footer.support}
              </a>
            )}
            <a
              href={getSiteRoute(lang, 'privacy')}
              onClick={(e) => {
                e.preventDefault();
                navigate(getSiteRoute(lang, 'privacy'));
              }}
              className="hover:text-[#14513E] py-1"
            >
              {t.footer.privacy}
            </a>
            <a
              href={getSiteRoute(lang, 'terms')}
              onClick={(e) => {
                e.preventDefault();
                navigate(getSiteRoute(lang, 'terms'));
              }}
              className="hover:text-[#14513E] py-1"
            >
              {t.footer.terms}
            </a>
            <a
              href={getSiteRoute(lang, 'contact')}
              onClick={(e) => {
                e.preventDefault();
                navigate(getSiteRoute(lang, 'contact'));
              }}
              className="hover:text-[#14513E] py-1"
            >
              {t.footer.contact}
            </a>
          </nav>

          <p className="text-xs text-[#6B6F6B]">{t.footer.copyright}</p>
        </div>
      </footer>
    </div>
  );
};

import React from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Mail } from 'lucide-react';
import { FEATURE_FLAGS } from '../../shared/config/flags';
import { CONTACT_EMAIL, getAppHref, getSiteRoute, type UiLang } from '../../shared/config/urls';
import { isRtl, TRANSLATIONS } from '../../shared/i18n/translations';

export type SiteSubpage = 'sources' | 'privacy' | 'terms' | 'support' | 'contact';

interface SubPagesProps {
  lang: UiLang;
  page: SiteSubpage;
  onNavigate: (path: string) => void;
}

export const SubPages: React.FC<SubPagesProps> = ({ lang, page, onNavigate }) => {
  const t = TRANSLATIONS[lang];
  const rtl = isRtl(lang);
  const BackIcon = rtl ? ArrowRight : ArrowLeft;

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <button
        type="button"
        onClick={() => onNavigate(getSiteRoute(lang))}
        className="mb-8 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#14513E] hover:underline"
      >
        <BackIcon size={16} />
        <span>{t.nav.backHome}</span>
      </button>

      {page === 'sources' && (
        <section className="space-y-6">
          <h1 className="font-display text-3xl font-semibold text-[#1B1F1D]">{t.sources.heading}</h1>
          <p className="text-base leading-relaxed text-[#6B6F6B]">{t.sources.intro}</p>
          <div className="divide-y divide-[#E5E1D6] rounded-3xl border border-[#E5E1D6] bg-white">
            {t.sources.items.map((item) => (
              <div key={item.name} className="p-5 sm:p-6 flex flex-col gap-1.5">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="text-base font-semibold text-[#1B1F1D]">{item.name}</h2>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#14513E] hover:underline shrink-0"
                  >
                    <span>Site</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
                <p className="text-sm text-[#6B6F6B]">{item.role}</p>
                <p className="text-xs font-medium text-[#B08A3E]">{item.license}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {page === 'privacy' && (
        <section className="space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-semibold text-[#1B1F1D]">{t.privacy.heading}</h1>
            <p className="text-sm text-[#6B6F6B]">{t.privacy.updated}</p>
          </div>
          <div className="space-y-4 rounded-3xl border border-[#E5E1D6] bg-white p-6 sm:p-8">
            {t.privacy.paragraphs.map((p, i) => (
              <p key={i} className="text-base leading-relaxed text-[#1B1F1D]">
                {p}
              </p>
            ))}
          </div>
        </section>
      )}

      {page === 'terms' && (
        <section className="space-y-6">
          <h1 className="font-display text-3xl font-semibold text-[#1B1F1D]">{t.terms.heading}</h1>
          <div className="space-y-4 rounded-3xl border border-[#E5E1D6] bg-white p-6 sm:p-8">
            {t.terms.paragraphs.map((p, i) => (
              <p key={i} className="text-base leading-relaxed text-[#1B1F1D]">
                {p}
              </p>
            ))}
          </div>
        </section>
      )}

      {page === 'support' && (
        <section className="space-y-6">
          <h1 className="font-display text-3xl font-semibold text-[#1B1F1D]">{t.support.heading}</h1>
          <div className="space-y-5 rounded-3xl border border-[#E5E1D6] bg-white p-6 sm:p-8">
            <p className="text-base leading-relaxed text-[#1B1F1D]">{t.support.intro}</p>
            {FEATURE_FLAGS.donations.enabled && (
              <p className="rounded-2xl bg-[#F2EFE8] p-4 text-sm leading-relaxed text-[#6B6F6B]">
                {t.support.localNote}
              </p>
            )}
            <p className="text-sm font-medium text-[#14513E]">{t.support.noPressure}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=Soutien%20Thaweb`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#14513E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3E2F] transition-colors"
              >
                <Mail size={16} />
                <span>{t.support.ctaLabel}</span>
              </a>
              <a
                href={getAppHref(lang)}
                className="inline-flex min-h-[44px] items-center rounded-2xl border border-[#E5E1D6] bg-[#F9F8F4] px-5 py-2.5 text-sm font-semibold text-[#1B1F1D] hover:bg-[#F2EFE8] transition-colors"
              >
                {t.nav.openApp}
              </a>
            </div>
          </div>
        </section>
      )}

      {page === 'contact' && (
        <section className="space-y-6">
          <h1 className="font-display text-3xl font-semibold text-[#1B1F1D]">{t.contact.heading}</h1>
          <div className="space-y-5 rounded-3xl border border-[#E5E1D6] bg-white p-6 sm:p-8">
            <p className="text-base leading-relaxed text-[#1B1F1D]">{t.contact.intro}</p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#14513E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3E2F] transition-colors"
            >
              <Mail size={16} />
              <span>
                {t.contact.emailLabel} · {CONTACT_EMAIL}
              </span>
            </a>
          </div>
        </section>
      )}
    </main>
  );
};

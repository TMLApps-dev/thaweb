import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { UiLang } from '../../shared/config/urls';
import { TRANSLATIONS } from '../../shared/i18n/translations';
import type { Ayah, Surah } from '../../shared/types/quran';
import { formatDigits, resolveDigitStyle } from '../../shared/utils/digits';

interface SearchModalProps {
  open: boolean;
  surahs: Surah[];
  cachedTranslations: Record<string, string>;
  uiLang: UiLang;
  digitStylePref: 'auto' | 'western' | 'arabic';
  onSelectSurah: (surahId: number) => void;
  onSelectAyah: (ayah: Ayah) => void;
  onClose: () => void;
}

function stripArabicDiacritics(str: string): string {
  return str
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .trim();
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  surahs,
  cachedTranslations,
  uiLang,
  digitStylePref,
  onSelectSurah,
  onSelectAyah,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const t = TRANSLATIONS[uiLang];
  const digitStyle = resolveDigitStyle(uiLang, digitStylePref);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return { surahMatches: [] as Surah[], verseMatches: [] as Ayah[] };

    const qLower = q.toLowerCase();
    const qNormAr = stripArabicDiacritics(q);

    // Exact verse key e.g. "2:255"
    const keyMatch = q.match(/^(\d{1,3})[:.](\d{1,3})$/);
    if (keyMatch) {
      const sNum = Number(keyMatch[1]);
      const aNum = Number(keyMatch[2]);
      const surah = surahs[sNum - 1];
      const ayah = surah?.ayahs[aNum - 1];
      return {
        surahMatches: surah ? [surah] : [],
        verseMatches: ayah ? [ayah] : [],
      };
    }

    const surahMatches = surahs
      .filter((s) => {
        return (
          String(s.id) === q ||
          s.nameSimple.toLowerCase().includes(qLower) ||
          s.nameFr.toLowerCase().includes(qLower) ||
          s.nameEn.toLowerCase().includes(qLower) ||
          stripArabicDiacritics(s.nameAr).includes(qNormAr)
        );
      })
      .slice(0, 8);

    const verseMatches: Ayah[] = [];
    if (q.length >= 2) {
      for (const s of surahs) {
        for (const a of s.ayahs) {
          const arNorm = stripArabicDiacritics(a.text);
          const tr = (cachedTranslations[a.key] || '').toLowerCase();
          if ((qNormAr && arNorm.includes(qNormAr)) || (tr && tr.includes(qLower))) {
            verseMatches.push(a);
            if (verseMatches.length >= 25) break;
          }
        }
        if (verseMatches.length >= 25) break;
      }
    }

    return { surahMatches, verseMatches };
  }, [query, surahs, cachedTranslations]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.app.searchModal.title}
    >
      <div
        className="w-full max-w-xl max-h-[86vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] border border-[var(--thw-border)] bg-[var(--thw-surface)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-[var(--thw-border)] px-4 py-3">
          <Search size={18} className="text-[var(--thw-text-muted)] shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.app.searchModal.placeholder}
            aria-label={t.app.searchModal.title}
            className="flex-1 min-h-[44px] bg-transparent text-sm text-[var(--thw-text)] placeholder:text-[var(--thw-text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.app.close}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--thw-surface-alt)] text-[var(--thw-text-muted)]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {!query.trim() ? (
            <p className="py-8 text-center text-xs text-[var(--thw-text-muted)]">
              {t.app.searchModal.searchTranslationHint}
            </p>
          ) : results.surahMatches.length === 0 && results.verseMatches.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--thw-text-muted)]">
              {t.app.searchModal.noResults}
            </p>
          ) : (
            <>
              {results.surahMatches.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[var(--thw-text-muted)]">
                    {t.app.searchModal.surahsSection}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {results.surahMatches.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          onSelectSurah(s.id);
                          onClose();
                        }}
                        className="flex min-h-[48px] items-center justify-between rounded-2xl border border-[var(--thw-border)] bg-[var(--thw-bg)] px-3.5 py-2 text-start hover:bg-[var(--thw-green-pale)]"
                      >
                        <span className="text-sm font-semibold text-[var(--thw-text)]">
                          {formatDigits(s.id, digitStyle)}. {uiLang === 'ar' ? s.nameAr : uiLang === 'fr' ? s.nameFr : s.nameEn}
                        </span>
                        <span className="font-quran text-base text-[var(--thw-green)]" dir="rtl" lang="ar">
                          {s.nameAr}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.verseMatches.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[var(--thw-text-muted)]">
                    {t.app.searchModal.versesSection}
                  </h3>
                  <div className="divide-y divide-[var(--thw-border)] rounded-2xl border border-[var(--thw-border)]">
                    {results.verseMatches.map((a) => (
                      <button
                        key={a.key}
                        type="button"
                        onClick={() => {
                          onSelectAyah(a);
                          onClose();
                        }}
                        className="w-full p-3.5 text-start hover:bg-[var(--thw-surface-alt)] space-y-1.5"
                      >
                        <p className="text-xs font-semibold text-[var(--thw-gold)] tabular-nums">
                          {formatDigits(a.surah, digitStyle)}:{formatDigits(a.ayah, digitStyle)} · {t.app.pageLabel}{' '}
                          {formatDigits(a.page, digitStyle)}
                        </p>
                        <p className="font-quran text-right text-lg leading-loose text-[var(--thw-text)]" dir="rtl" lang="ar">
                          {a.text}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

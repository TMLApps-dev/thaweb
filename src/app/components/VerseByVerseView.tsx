import React, { useEffect, useRef } from 'react';
import { Bookmark, Check, Download, Loader2 } from 'lucide-react';
import type { UiLang } from '../../shared/config/urls';
import { TRANSLATION_EDITIONS } from '../../shared/data/catalogs';
import { TRANSLATIONS } from '../../shared/i18n/translations';
import type { Ayah, Surah } from '../../shared/types/quran';
import { formatDigits, resolveDigitStyle } from '../../shared/utils/digits';

interface VerseByVerseViewProps {
  surah: Surah;
  translationsMap: Record<string, string>;
  translationLoading: boolean;
  translationId: number;
  showTranslation: boolean;
  hideArabic: boolean;
  hideTranslation: boolean;
  arabicFontSize: number;
  translationFontSize: number;
  uiLang: UiLang;
  digitStylePref: 'auto' | 'western' | 'arabic';
  activeVerseKey: string | null;
  bookmarkedKeys: Set<string>;
  isSurahOffline: boolean;
  downloadingOffline: boolean;
  onCenterTap: () => void;
  onWordTap: (ayah: Ayah, wordText: string, wordIndex: number) => void;
  onVerseTap: (ayah: Ayah) => void;
  onDownloadSurah: () => void;
}

export const VerseByVerseView: React.FC<VerseByVerseViewProps> = ({
  surah,
  translationsMap,
  translationLoading,
  translationId,
  showTranslation,
  hideArabic,
  hideTranslation,
  arabicFontSize,
  translationFontSize,
  uiLang,
  digitStylePref,
  activeVerseKey,
  bookmarkedKeys,
  isSurahOffline,
  downloadingOffline,
  onCenterTap,
  onWordTap,
  onVerseTap,
  onDownloadSurah,
}) => {
  const t = TRANSLATIONS[uiLang];
  const digitStyle = resolveDigitStyle(uiLang, digitStylePref);
  const edition = TRANSLATION_EDITIONS.find((e) => e.id === translationId);
  const verseRefs = useRef<Map<string, HTMLElement>>(new Map());

  useEffect(() => {
    if (!activeVerseKey) return;
    const el = verseRefs.current.get(activeVerseKey);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeVerseKey]);

  const handleSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    onCenterTap();
  };

  return (
    <div
      className="mx-auto max-w-2xl px-4 pt-14 pb-36 sm:px-6 space-y-6"
      onClick={handleSurfaceClick}
      data-testid="verse-by-verse-view"
    >
      {/* Surah Ornamental Header */}
      <div className="rounded-3xl border border-[var(--thw-border)] bg-[var(--thw-surface)] p-5 text-center space-y-3">
        <h2 className="font-quran text-2xl sm:text-3xl text-[var(--thw-green)]" dir="rtl" lang="ar">
          سورة {surah.nameAr}
        </h2>
        <p className="text-xs font-medium text-[var(--thw-text-muted)]">
          {uiLang === 'fr' ? surah.nameFr : uiLang === 'ar' ? surah.nameAr : surah.nameEn}
          {' · '}
          {formatDigits(surah.versesCount, digitStyle)}{' '}
          {uiLang === 'ar' ? 'آية' : uiLang === 'fr' ? 'versets' : 'verses'}
          {edition && showTranslation && !hideTranslation ? ` · ${edition.authorName}` : ''}
        </p>

        <div className="pt-1 flex justify-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDownloadSurah();
            }}
            disabled={isSurahOffline || downloadingOffline}
            className={`inline-flex min-h-[40px] max-w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              isSurahOffline
                ? 'bg-[var(--thw-green-pale)] text-[var(--thw-green)]'
                : 'border border-[var(--thw-border)] bg-[var(--thw-bg)] text-[var(--thw-text)] hover:bg-[var(--thw-surface-alt)]'
            }`}
          >
            {downloadingOffline ? (
              <Loader2 size={14} className="animate-spin shrink-0" />
            ) : isSurahOffline ? (
              <Check size={14} className="shrink-0" />
            ) : (
              <Download size={14} className="shrink-0" />
            )}
            <span className="truncate">
              {downloadingOffline
                ? t.app.downloadingSurah
                : isSurahOffline
                ? t.app.surahDownloaded
                : t.app.downloadSurahOffline}
            </span>
          </button>
        </div>
      </div>

      {surah.bismillahPre && (
        <p
          className="font-quran text-center text-[var(--thw-text)]"
          style={{ fontSize: `${Math.max(22, arabicFontSize - 2)}px`, lineHeight: 1.9 }}
          dir="rtl"
          lang="ar"
        >
          بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
        </p>
      )}

      {/* Verses List */}
      <div className="divide-y divide-[var(--thw-border)]">
        {surah.ayahs.map((ayah) => {
          const isPlaying = activeVerseKey === ayah.key;
          const isBookmarked = bookmarkedKeys.has(ayah.key);
          const words = ayah.text.split(/\s+/).filter(Boolean);
          const translationText = translationsMap[ayah.key];

          return (
            <article
              key={ayah.key}
              ref={(node) => {
                if (node) verseRefs.current.set(ayah.key, node);
                else verseRefs.current.delete(ayah.key);
              }}
              data-verse-key={ayah.key}
              className={`py-6 px-3 rounded-2xl transition-colors space-y-3 ${
                isPlaying ? 'bg-[var(--thw-green-pale)]/60' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onVerseTap(ayah);
                  }}
                  className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border px-2.5 text-xs font-semibold tabular-nums transition-colors ${
                    isBookmarked
                      ? 'border-[var(--thw-gold)] bg-[var(--thw-gold)] text-white'
                      : 'border-[var(--thw-gold)] text-[var(--thw-gold)] hover:bg-[var(--thw-gold)]/10'
                  }`}
                  aria-label={`Verse ${ayah.key}`}
                >
                  {formatDigits(ayah.surah, digitStyle)}:{formatDigits(ayah.ayah, digitStyle)}
                </button>

                {isBookmarked && (
                  <Bookmark size={15} className="text-[var(--thw-gold)]" fill="currentColor" />
                )}
              </div>

              {!hideArabic && (
                <div
                  className="font-quran text-right text-[var(--thw-text)]"
                  style={{ fontSize: `${arabicFontSize}px`, lineHeight: 2.1 }}
                  dir="rtl"
                  lang="ar"
                >
                  {words.map((word, idx) => (
                    <React.Fragment key={`${ayah.key}-${idx}`}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onWordTap(ayah, word, idx + 1);
                        }}
                        className="inline cursor-pointer rounded px-0.5 hover:bg-[var(--thw-green-pale)]/80"
                      >
                        {word}
                      </button>{' '}
                    </React.Fragment>
                  ))}
                </div>
              )}

              {showTranslation && !hideTranslation && (
                <div
                  className="text-[var(--thw-text-muted)] leading-relaxed"
                  style={{ fontSize: `${translationFontSize}px` }}
                >
                  {translationLoading && !translationText ? (
                    <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--thw-surface-alt)]" />
                  ) : translationText ? (
                    <p>{translationText}</p>
                  ) : (
                    <p className="text-xs italic opacity-75">—</p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

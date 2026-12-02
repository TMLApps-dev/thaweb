import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { UiLang } from '../../shared/config/urls';
import type { Ayah, Surah } from '../../shared/types/quran';
import { formatAyahEndMarker, resolveDigitStyle } from '../../shared/utils/digits';

interface MushafPageViewProps {
  page: number;
  surahs: Surah[];
  uiLang: UiLang;
  digitStylePref: 'auto' | 'western' | 'arabic';
  arabicFontSize: number;
  hideArabic: boolean;
  activeVerseKey: string | null;
  bookmarkedKeys: Set<string>;
  onCenterTap: () => void;
  onWordTap: (ayah: Ayah, wordText: string, wordIndex: number) => void;
  onVerseTap: (ayah: Ayah) => void;
  onChangePage: (nextPage: number) => void;
}

export const MushafPageView: React.FC<MushafPageViewProps> = ({
  page,
  surahs,
  uiLang,
  digitStylePref,
  arabicFontSize,
  hideArabic,
  activeVerseKey,
  bookmarkedKeys,
  onCenterTap,
  onWordTap,
  onVerseTap,
  onChangePage,
}) => {
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const digitStyle = resolveDigitStyle(uiLang, digitStylePref);

  // Collect all verses belonging to this Mushaf page grouped by Surah
  const groups: Array<{ surah: Surah; ayahs: Ayah[] }> = [];
  for (const s of surahs) {
    if (s.pages[1] < page || s.pages[0] > page) continue;
    const pageAyahs = s.ayahs.filter((a) => a.page === page);
    if (pageAyahs.length > 0) {
      groups.push({ surah: s, ayahs: pageAyahs });
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      // Arabic Mushaf turns pages left-to-right (swipe right = next page)
      if (dx > 0 && page < 604) onChangePage(page + 1);
      if (dx < 0 && page > 1) onChangePage(page - 1);
    }
  };

  const handleSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    onCenterTap();
  };

  return (
    <div
      className="relative flex min-h-screen w-full flex-col items-center justify-center px-4 py-8 sm:px-8 select-none cursor-pointer"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={handleSurfaceClick}
      data-testid="mushaf-page-surface"
    >
      {/* Subtle Desktop Edge Page Turners (revealed on hover/focus without cluttering rest state) */}
      <div className="pointer-events-none fixed inset-y-0 inset-x-2 hidden md:flex items-center justify-between z-10">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (page < 604) onChangePage(page + 1);
          }}
          disabled={page >= 604}
          aria-label="Next Mushaf page"
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--thw-surface)]/80 border border-[var(--thw-border)] text-[var(--thw-text-muted)] opacity-0 hover:opacity-100 focus-visible:opacity-100 transition-opacity disabled:opacity-0"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (page > 1) onChangePage(page - 1);
          }}
          disabled={page <= 1}
          aria-label="Previous Mushaf page"
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--thw-surface)]/80 border border-[var(--thw-border)] text-[var(--thw-text-muted)] opacity-0 hover:opacity-100 focus-visible:opacity-100 transition-opacity disabled:opacity-0"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <article className="w-full max-w-2xl space-y-6">
        {groups.map(({ surah, ayahs }) => {
          const startsHere = ayahs[0]?.ayah === 1;
          return (
            <section key={surah.id} className="space-y-4">
              {startsHere && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-[var(--thw-gold)]/55 bg-[var(--thw-surface-alt)]/75 px-4 py-2 text-center">
                    <h2 className="font-quran text-xl sm:text-2xl text-[var(--thw-green)]" dir="rtl" lang="ar">
                      سورة {surah.nameAr}
                    </h2>
                  </div>
                  {surah.bismillahPre && (
                    <p
                      className="font-quran text-center text-[var(--thw-text)]"
                      style={{ fontSize: `${Math.max(20, arabicFontSize - 2)}px`, lineHeight: 1.9 }}
                      dir="rtl"
                      lang="ar"
                    >
                      بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
                    </p>
                  )}
                </div>
              )}

              <div
                className="font-quran text-justify text-[var(--thw-text)]"
                style={{
                  fontSize: `${arabicFontSize}px`,
                  lineHeight: 2.15,
                  textAlignLast: 'center',
                }}
                dir="rtl"
                lang="ar"
              >
                {hideArabic ? (
                  <p className="py-12 text-center font-sans text-sm text-[var(--thw-text-muted)]" dir="ltr">
                    ···
                  </p>
                ) : (
                  ayahs.map((ayah) => {
                    const isPlaying = activeVerseKey === ayah.key;
                    const isBookmarked = bookmarkedKeys.has(ayah.key);
                    const words = ayah.text.split(/\s+/).filter(Boolean);
                    return (
                      <span
                        key={ayah.key}
                        data-verse-key={ayah.key}
                        className={`inline transition-colors rounded-lg ${
                          isPlaying ? 'bg-[var(--thw-green-pale)] px-1' : ''
                        }`}
                      >
                        {words.map((word, wIdx) => (
                          <React.Fragment key={`${ayah.key}-${wIdx}`}>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onWordTap(ayah, word, wIdx + 1);
                              }}
                              className="inline cursor-pointer rounded px-0.5 hover:bg-[var(--thw-green-pale)]/70 focus-visible:outline-2 focus-visible:outline-[var(--thw-green)] transition-colors"
                            >
                              {word}
                            </button>{' '}
                          </React.Fragment>
                        ))}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onVerseTap(ayah);
                          }}
                          aria-label={`Verse ${ayah.key}`}
                          className={`mx-1 inline-flex h-[1.45em] min-w-[1.45em] items-center justify-center rounded-full border px-1 text-[0.52em] font-sans font-semibold align-middle tabular-nums transition-colors ${
                            isBookmarked
                              ? 'border-[var(--thw-gold)] bg-[var(--thw-gold)] text-white'
                              : 'border-[var(--thw-gold)] text-[var(--thw-gold)] hover:bg-[var(--thw-gold)]/15'
                          }`}
                        >
                          {formatAyahEndMarker(ayah.ayah, digitStyle)}
                        </button>{' '}
                      </span>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </article>
    </div>
  );
};

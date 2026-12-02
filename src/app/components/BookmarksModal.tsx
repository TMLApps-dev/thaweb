import React from 'react';
import { Trash2, X } from 'lucide-react';
import type { UiLang } from '../../shared/config/urls';
import { TRANSLATIONS } from '../../shared/i18n/translations';
import type { Bookmark, Surah } from '../../shared/types/quran';
import { formatDigits, resolveDigitStyle } from '../../shared/utils/digits';

interface BookmarksModalProps {
  open: boolean;
  bookmarks: Bookmark[];
  surahs: Surah[];
  uiLang: UiLang;
  digitStylePref: 'auto' | 'western' | 'arabic';
  onOpenBookmark: (b: Bookmark) => void;
  onRemoveBookmark: (id: string) => void;
  onClose: () => void;
}

export const BookmarksModal: React.FC<BookmarksModalProps> = ({
  open,
  bookmarks,
  surahs,
  uiLang,
  digitStylePref,
  onOpenBookmark,
  onRemoveBookmark,
  onClose,
}) => {
  if (!open) return null;
  const t = TRANSLATIONS[uiLang];
  const digitStyle = resolveDigitStyle(uiLang, digitStylePref);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.app.bookmarksModal.title}
    >
      <div
        className="w-full max-w-lg max-h-[82vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] border border-[var(--thw-border)] bg-[var(--thw-surface)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--thw-border)] px-5 py-4">
          <h2 className="text-base font-semibold text-[var(--thw-text)]">
            {t.app.bookmarksModal.title} ({formatDigits(bookmarks.length, digitStyle)})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.app.close}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--thw-surface-alt)] text-[var(--thw-text-muted)]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {bookmarks.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--thw-text-muted)]">
              {t.app.bookmarksModal.empty}
            </p>
          ) : (
            <div className="divide-y divide-[var(--thw-border)]">
              {bookmarks.map((b) => {
                const surah = surahs[b.surah - 1];
                const surahName = surah
                  ? uiLang === 'ar'
                    ? surah.nameAr
                    : uiLang === 'fr'
                    ? surah.nameFr
                    : surah.nameEn
                  : String(b.surah);

                return (
                  <div key={b.id} className="flex items-center justify-between gap-3 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenBookmark(b);
                        onClose();
                      }}
                      className="flex-1 min-h-[44px] text-start"
                    >
                      <p className="text-sm font-semibold text-[var(--thw-text)]">
                        {surahName} · {formatDigits(b.surah, digitStyle)}:{formatDigits(b.ayah, digitStyle)}
                      </p>
                      <p className="text-xs text-[var(--thw-text-muted)] tabular-nums">
                        {t.app.pageLabel} {formatDigits(b.page, digitStyle)}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(b.id)}
                      aria-label={`${t.app.bookmarksModal.remove} ${b.verseKey}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--thw-text-muted)] hover:bg-[var(--thw-surface-alt)] hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

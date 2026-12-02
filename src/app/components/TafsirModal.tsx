import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { UiLang } from '../../shared/config/urls';
import { TAFSIR_EDITIONS } from '../../shared/data/catalogs';
import { TRANSLATIONS } from '../../shared/i18n/translations';
import type { Ayah } from '../../shared/types/quran';
import { formatDigits, resolveDigitStyle } from '../../shared/utils/digits';
import { fetchVerseTafsir } from '../services/quranData';

interface TafsirModalProps {
  ayah: Ayah | null;
  tafsirId: number | null;
  uiLang: UiLang;
  digitStylePref: 'auto' | 'western' | 'arabic';
  onSelectTafsir: (id: number) => void;
  onClose: () => void;
}

export const TafsirModal: React.FC<TafsirModalProps> = ({
  ayah,
  tafsirId,
  uiLang,
  digitStylePref,
  onSelectTafsir,
  onClose,
}) => {
  const t = TRANSLATIONS[uiLang];
  const digitStyle = resolveDigitStyle(uiLang, digitStylePref);
  const [langFilter, setLangFilter] = useState<'ar' | 'en'>(uiLang === 'ar' ? 'ar' : 'en');
  const [choosing, setChoosing] = useState(tafsirId === null);
  const [contentHtml, setContentHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (tafsirId === null) {
      setChoosing(true);
      return;
    }
    setChoosing(false);
  }, [tafsirId]);

  useEffect(() => {
    if (!ayah || !tafsirId || choosing) return;
    let active = true;
    setLoading(true);
    setError(false);
    fetchVerseTafsir(tafsirId, ayah.key)
      .then((res) => {
        if (active) setContentHtml(res.textHtml);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ayah, tafsirId, choosing]);

  if (!ayah) return null;

  const availableEditions = TAFSIR_EDITIONS.filter((e) => e.language === langFilter);
  const currentEdition = TAFSIR_EDITIONS.find((e) => e.id === tafsirId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.app.tafsirModal.title}
    >
      <div
        className="w-full max-w-2xl max-h-[86vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] border border-[var(--thw-border)] bg-[var(--thw-surface)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--thw-border)] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--thw-text)]">
              {t.app.tafsirModal.title} · {formatDigits(ayah.surah, digitStyle)}:
              {formatDigits(ayah.ayah, digitStyle)}
            </h2>
            {currentEdition && !choosing && (
              <p className="text-xs text-[var(--thw-text-muted)]">{currentEdition.name}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!choosing && (
              <button
                type="button"
                onClick={() => setChoosing(true)}
                className="min-h-[36px] rounded-xl bg-[var(--thw-surface-alt)] px-3 text-xs font-semibold text-[var(--thw-green)]"
              >
                {t.app.tafsirModal.changeEdition}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.app.close}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--thw-surface-alt)] text-[var(--thw-text-muted)]"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Arabic verse context */}
          <p className="font-quran text-right text-xl leading-loose text-[var(--thw-green)] rounded-2xl bg-[var(--thw-surface-alt)]/60 p-4" dir="rtl" lang="ar">
            {ayah.text}
          </p>

          {choosing ? (
            <div className="space-y-4">
              <p className="text-sm font-medium text-[var(--thw-text)]">
                {t.app.tafsirModal.choosePrompt}
              </p>

              {uiLang === 'fr' && (
                <p className="text-xs text-[var(--thw-text-muted)] rounded-xl bg-[var(--thw-surface-alt)] p-3">
                  {t.app.tafsirModal.noFrenchNote}
                </p>
              )}

              {/* Only genuinely available languages displayed */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLangFilter('ar')}
                  className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold transition-colors ${
                    langFilter === 'ar'
                      ? 'bg-[var(--thw-green)] text-white'
                      : 'bg-[var(--thw-surface-alt)] text-[var(--thw-text)]'
                  }`}
                >
                  العربية
                </button>
                <button
                  type="button"
                  onClick={() => setLangFilter('en')}
                  className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold transition-colors ${
                    langFilter === 'en'
                      ? 'bg-[var(--thw-green)] text-white'
                      : 'bg-[var(--thw-surface-alt)] text-[var(--thw-text)]'
                  }`}
                >
                  English
                </button>
              </div>

              <div className="divide-y divide-[var(--thw-border)] rounded-2xl border border-[var(--thw-border)]">
                {availableEditions.map((ed) => (
                  <button
                    key={ed.id}
                    type="button"
                    onClick={() => {
                      onSelectTafsir(ed.id);
                      setChoosing(false);
                    }}
                    className="flex w-full min-h-[54px] items-center justify-between px-4 py-3 text-start hover:bg-[var(--thw-surface-alt)] transition-colors"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--thw-text)]">{ed.name}</p>
                      <p className="text-xs text-[var(--thw-text-muted)]">{ed.authorName}</p>
                    </div>
                    {tafsirId === ed.id && (
                      <span className="text-xs font-semibold text-[var(--thw-green)]">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ) : loading ? (
            <div className="space-y-3 py-4">
              <div className="h-4 w-full animate-pulse rounded bg-[var(--thw-surface-alt)]" />
              <div className="h-4 w-11/12 animate-pulse rounded bg-[var(--thw-surface-alt)]" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--thw-surface-alt)]" />
            </div>
          ) : error ? (
            <p className="rounded-2xl bg-[var(--thw-paused-bg)] p-4 text-sm text-[var(--thw-paused-text)]">
              {t.app.tafsirModal.error}
            </p>
          ) : (
            <div
              className={`prose-sm max-w-none text-base leading-relaxed text-[var(--thw-text)] space-y-3 ${
                currentEdition?.language === 'ar' ? 'text-right font-sans' : ''
              }`}
              dir={currentEdition?.language === 'ar' ? 'rtl' : 'ltr'}
              lang={currentEdition?.language || 'en'}
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

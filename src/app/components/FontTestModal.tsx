import React from 'react';
import { X } from 'lucide-react';
import type { UiLang } from '../../shared/config/urls';
import { TRANSLATIONS } from '../../shared/i18n/translations';
import type { QuranDataset } from '../../shared/types/quran';

interface FontTestModalProps {
  open: boolean;
  dataset: QuranDataset;
  uiLang: UiLang;
  onClose: () => void;
}

// 20 curated verse keys covering muqatta'at, maddah, sukun, shaddah, tanween, waqf marks, and sajda
const VERIFICATION_KEYS = [
  '1:1', '1:7', '2:1', '2:2', '2:255', '2:282', '3:18', '18:10', '19:1', '24:35',
  '36:1', '55:1', '59:22', '67:1', '87:1', '96:1', '97:1', '108:1', '112:1', '114:6',
];

export const FontTestModal: React.FC<FontTestModalProps> = ({ open, dataset, uiLang, onClose }) => {
  if (!open) return null;
  const t = TRANSLATIONS[uiLang];

  const verseList = VERIFICATION_KEYS.map((key) => {
    const [s, a] = key.split(':').map(Number);
    return dataset.surahs[s - 1]?.ayahs[a - 1];
  }).filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.app.fontTest.title}
    >
      <div
        className="w-full max-w-2xl max-h-[86vh] flex flex-col rounded-[28px] border border-[var(--thw-border)] bg-[var(--thw-surface)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--thw-border)] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--thw-text)]">{t.app.fontTest.title}</h2>
            <p className="text-xs text-[var(--thw-text-muted)]">{t.app.fontTest.desc}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.app.close}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--thw-surface-alt)] text-[var(--thw-text-muted)]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="rounded-2xl bg-[var(--thw-surface-alt)] p-3 text-xs space-y-1">
            <p className="font-semibold text-[var(--thw-text)]">
              {dataset.surahCount} surahs · {dataset.ayahCount} verses · v{dataset.version}
            </p>
            <p className="font-mono text-[11px] break-all text-[var(--thw-text-muted)]">
              {t.app.fontTest.checksumLabel}: {dataset.sha256}
            </p>
          </div>

          <div className="divide-y divide-[var(--thw-border)]">
            {verseList.map((ayah) => (
              <div key={ayah.key} className="py-3 space-y-1">
                <span className="text-xs font-semibold text-[var(--thw-gold)] tabular-nums">
                  {ayah.key} (p. {ayah.page})
                </span>
                <p className="font-quran text-right text-2xl leading-[2.1] text-[var(--thw-text)]" dir="rtl" lang="ar">
                  {ayah.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

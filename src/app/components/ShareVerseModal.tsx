import React, { useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { UiLang } from '../../shared/config/urls';
import { BRAND_NAME, TRANSLATIONS } from '../../shared/i18n/translations';
import type { Ayah, Surah } from '../../shared/types/quran';

interface ShareVerseModalProps {
  ayah: Ayah | null;
  surah: Surah | null;
  translationText: string;
  uiLang: UiLang;
  onClose: () => void;
}

export const ShareVerseModal: React.FC<ShareVerseModalProps> = ({
  ayah,
  surah,
  translationText,
  uiLang,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  if (!ayah || !surah) return null;

  const t = TRANSLATIONS[uiLang];
  const refLabel = `${uiLang === 'ar' ? surah.nameAr : uiLang === 'fr' ? surah.nameFr : surah.nameEn} · ${ayah.surah}:${ayah.ayah}`;

  const handleCopy = async () => {
    const text = [ayah.text, translationText, `— ${refLabel} (${BRAND_NAME[uiLang]})`]
      .filter(Boolean)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Cream background + inner gold frame
    ctx.fillStyle = '#F9F8F4';
    ctx.fillRect(0, 0, 1080, 1080);

    ctx.strokeStyle = '#B08A3E';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, 984, 984);

    // Arabic text
    ctx.fillStyle = '#14513E';
    ctx.textAlign = 'center';
    ctx.font = '52px "Amiri Quran", serif';
    const arWords = ayah.text.split(' ');
    const arLines: string[] = [];
    let currentLine = '';
    for (const w of arWords) {
      const test = currentLine ? `${currentLine} ${w}` : w;
      if (ctx.measureText(test).width > 820) {
        arLines.push(currentLine);
        currentLine = w;
      } else {
        currentLine = test;
      }
    }
    if (currentLine) arLines.push(currentLine);

    let y = 320;
    for (const line of arLines.slice(0, 6)) {
      ctx.fillText(line, 540, y);
      y += 88;
    }

    // Translation text
    if (translationText) {
      ctx.fillStyle = '#1B1F1D';
      ctx.font = '26px "Plus Jakarta Sans", sans-serif';
      const trWords = translationText.split(' ');
      const trLines: string[] = [];
      let trCurr = '';
      for (const w of trWords) {
        const test = trCurr ? `${trCurr} ${w}` : w;
        if (ctx.measureText(test).width > 820) {
          trLines.push(trCurr);
          trCurr = w;
        } else {
          trCurr = test;
        }
      }
      if (trCurr) trLines.push(trCurr);
      y += 30;
      for (const line of trLines.slice(0, 5)) {
        ctx.fillText(line, 540, y);
        y += 40;
      }
    }

    // Reference & Brand
    ctx.fillStyle = '#B08A3E';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(refLabel, 540, 920);
    ctx.fillStyle = '#6B6F6B';
    ctx.font = '20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(BRAND_NAME[uiLang], 540, 965);

    const link = document.createElement('a');
    link.download = `thaweb-${ayah.surah}-${ayah.ayah}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.app.shareModal.title}
    >
      <div
        className="w-full max-w-lg rounded-t-[28px] sm:rounded-[28px] border border-[var(--thw-border)] bg-[var(--thw-surface)] p-5 pb-safe shadow-xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[var(--thw-text)]">{t.app.shareModal.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.app.close}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--thw-surface-alt)] text-[var(--thw-text-muted)]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Visual Card Preview */}
        <div className="rounded-3xl border-2 border-[#B08A3E]/60 bg-[#F9F8F4] p-6 text-center space-y-4">
          <p className="font-quran text-2xl leading-[2] text-[#14513E]" dir="rtl" lang="ar">
            {ayah.text}
          </p>
          {translationText && (
            <p className="text-sm leading-relaxed text-[#1B1F1D]">{translationText}</p>
          )}
          <p className="text-xs font-semibold text-[#B08A3E]">{refLabel}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[var(--thw-green)] px-4 text-sm font-semibold text-white hover:bg-[var(--thw-green-hover)]"
          >
            <Download size={16} />
            <span>{t.app.shareModal.downloadPng}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[var(--thw-border)] bg-[var(--thw-surface-alt)] px-4 text-sm font-semibold text-[var(--thw-text)]"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? t.app.shareModal.copied : t.app.shareModal.copyText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

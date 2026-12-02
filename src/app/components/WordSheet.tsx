import React, { useEffect, useState } from 'react';
import { Bookmark, BookText, ChevronDown, Play, Share2, Volume2, X } from 'lucide-react';
import type { UiLang } from '../../shared/config/urls';
import { TRANSLATIONS } from '../../shared/i18n/translations';
import type { Ayah, WordGloss } from '../../shared/types/quran';
import { formatDigits, resolveDigitStyle } from '../../shared/utils/digits';
import { fetchVerseWords } from '../services/quranData';

interface WordSheetProps {
  ayah: Ayah | null;
  selectedWordText: string;
  selectedWordIndex: number;
  uiLang: UiLang;
  digitStylePref: 'auto' | 'western' | 'arabic';
  isBookmarked: boolean;
  onClose: () => void;
  onOpenTafsir: (ayah: Ayah) => void;
  onReadFromHere: (ayah: Ayah) => void;
  onToggleBookmark: (ayah: Ayah) => void;
  onShareVerse: (ayah: Ayah) => void;
  onAudioError: () => void;
}

export const WordSheet: React.FC<WordSheetProps> = ({
  ayah,
  selectedWordText,
  selectedWordIndex,
  uiLang,
  digitStylePref,
  isBookmarked,
  onClose,
  onOpenTafsir,
  onReadFromHere,
  onToggleBookmark,
  onShareVerse,
  onAudioError,
}) => {
  const [words, setWords] = useState<WordGloss[]>([]);
  const [loading, setLoading] = useState(false);
  const [grammarOpen, setGrammarOpen] = useState(false);
  const t = TRANSLATIONS[uiLang];
  const digitStyle = resolveDigitStyle(uiLang, digitStylePref);

  useEffect(() => {
    if (!ayah) return;
    let active = true;
    setLoading(true);
    setGrammarOpen(false);
    fetchVerseWords(ayah.key, uiLang)
      .then((list) => {
        if (active) setWords(list);
      })
      .catch(() => {
        if (active) setWords([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ayah, uiLang]);

  if (!ayah) return null;

  // Strictly 1-to-1 aligned word matching by position (never merge two words)
  const matchedWord =
    words.find((w) => w.position === selectedWordIndex) ||
    words[Math.max(0, selectedWordIndex - 1)];

  const playWordAudio = () => {
    if (!matchedWord?.audioUrl) {
      onAudioError();
      return;
    }
    const audio = new Audio(matchedWord.audioUrl);
    audio.play().catch(() => onAudioError());
  };

  const showSourceLangNote =
    matchedWord &&
    matchedWord.translationLanguage &&
    ((uiLang === 'fr' && matchedWord.translationLanguage !== 'french') ||
      (uiLang === 'ar' && matchedWord.translationLanguage !== 'arabic'));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.app.wordSheet.title}
    >
      <div
        className="w-full max-w-xl rounded-t-[28px] border-t border-[var(--thw-border)] bg-[var(--thw-surface)] p-5 pb-safe shadow-xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-1.5 w-10 rounded-full bg-[var(--thw-border)]" />

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--thw-text-muted)] tabular-nums">
            {t.app.wordSheet.title} · {formatDigits(ayah.surah, digitStyle)}:
            {formatDigits(ayah.ayah, digitStyle)}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.app.close}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--thw-surface-alt)] text-[var(--thw-text-muted)]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Selected Word Highlight */}
        <div className="rounded-2xl bg-[var(--thw-surface-alt)]/70 px-4 py-5 text-center space-y-2.5">
          <p className="font-quran text-4xl leading-[2.25] py-1 text-[var(--thw-green)]" dir="rtl" lang="ar">
            {matchedWord?.textUthmani || selectedWordText}
          </p>

          {loading ? (
            <div className="mx-auto h-4 w-36 animate-pulse rounded bg-[var(--thw-border)]" />
          ) : (
            <>
              {matchedWord?.transliteration && (
                <p className="pt-1 text-xs font-medium text-[var(--thw-gold)]">{matchedWord.transliteration}</p>
              )}
              {matchedWord?.translationText && (
                <p className="text-base font-semibold text-[var(--thw-text)]">
                  {matchedWord.translationText}
                </p>
              )}
              {showSourceLangNote && (
                <p className="text-[11px] text-[var(--thw-text-muted)]">
                  {t.app.wordSheet.sourceLangNote}
                </p>
              )}
            </>
          )}

          <div className="pt-1 flex justify-center">
            <button
              type="button"
              onClick={playWordAudio}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--thw-border)] bg-[var(--thw-surface)] px-4 text-xs font-semibold text-[var(--thw-green)] hover:bg-[var(--thw-green-pale)]"
            >
              <Volume2 size={15} />
              <span>{t.app.wordSheet.listenWord}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Grammatical Analysis Block */}
        <div className="rounded-2xl border border-[var(--thw-border)] overflow-hidden">
          <button
            type="button"
            onClick={() => setGrammarOpen((v) => !v)}
            aria-expanded={grammarOpen}
            className="flex w-full min-h-[44px] items-center justify-between px-4 text-xs font-semibold text-[var(--thw-text)]"
          >
            <span>{t.app.wordSheet.grammarTitle}</span>
            <ChevronDown size={16} className={`transition-transform ${grammarOpen ? 'rotate-180' : ''}`} />
          </button>
          {grammarOpen && (
            <div className="border-t border-[var(--thw-border)] px-4 py-3 text-xs text-[var(--thw-text-muted)]">
              {matchedWord?.grammarSummary || t.app.wordSheet.grammarUnavailable}
            </div>
          )}
        </div>

        {/* Strictly 4 Visible Actions */}
        <div className="grid grid-cols-4 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenTafsir(ayah);
            }}
            className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--thw-surface-alt)] px-2 text-[11px] font-semibold text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]"
          >
            <BookText size={16} className="text-[var(--thw-green)]" />
            <span className="truncate max-w-full">{t.app.wordSheet.actions.tafsir}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onReadFromHere(ayah);
            }}
            className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--thw-surface-alt)] px-2 text-[11px] font-semibold text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]"
          >
            <Play size={16} className="text-[var(--thw-green)]" />
            <span className="truncate max-w-full">{t.app.wordSheet.actions.readFromHere}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(ayah)}
            className={`flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl px-2 text-[11px] font-semibold transition-colors ${
              isBookmarked
                ? 'bg-[var(--thw-green-pale)] text-[var(--thw-green)]'
                : 'bg-[var(--thw-surface-alt)] text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]'
            }`}
          >
            <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} className="text-[var(--thw-green)]" />
            <span className="truncate max-w-full">
              {isBookmarked ? t.app.wordSheet.actions.bookmarked : t.app.wordSheet.actions.bookmark}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onShareVerse(ayah);
            }}
            className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--thw-surface-alt)] px-2 text-[11px] font-semibold text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]"
          >
            <Share2 size={16} className="text-[var(--thw-green)]" />
            <span className="truncate max-w-full">{t.app.wordSheet.actions.shareImage}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

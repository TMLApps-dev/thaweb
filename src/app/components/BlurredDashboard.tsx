import React from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  ListTree,
  Pause,
  Play,
  Search,
  Settings,
  X,
} from 'lucide-react';
import type { UiLang } from '../../shared/config/urls';
import { getReciterDisplayName, RECITERS } from '../../shared/data/catalogs';
import { TRANSLATIONS } from '../../shared/i18n/translations';
import type { AutoScrollMode, ReadingMode, Surah } from '../../shared/types/quran';
import { formatDigits, resolveDigitStyle } from '../../shared/utils/digits';
import { computeKhatmaProgress } from '../../shared/utils/khatma';

export type AudioPlaybackScope = 'single' | 'loop' | 'range' | 'continuous';

interface BlurredDashboardProps {
  visible: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onClose: () => void;
  onInteraction: () => void;
  uiLang: UiLang;
  digitStylePref: 'auto' | 'western' | 'arabic';
  currentPage: number;
  currentSurah: Surah;
  currentAyah: number;
  surahs: Surah[];
  khatmaEnabled: boolean;
  khatmaStartDate: string | null;
  readingMode: ReadingMode;
  onToggleReadingMode: () => void;
  isPlaying: boolean;
  isPaused: boolean;
  onTogglePlayPause: () => void;
  autoScrollMode: AutoScrollMode;
  onChangeAutoScrollMode: (mode: AutoScrollMode) => void;
  autoScrollSpeed: number;
  onChangeAutoScrollSpeed: (speed: number) => void;
  playbackRate: 0.75 | 1 | 1.25 | 1.5;
  onChangePlaybackRate: (rate: 0.75 | 1 | 1.25 | 1.5) => void;
  reciterId: number;
  onChangeReciter: (id: number) => void;
  audioScope: AudioPlaybackScope;
  onChangeAudioScope: (scope: AudioPlaybackScope) => void;
  rangeFrom: number;
  rangeTo: number;
  onChangeRange: (from: number, to: number) => void;
  hideArabic: boolean;
  hideTranslation: boolean;
  onToggleHideArabic: () => void;
  onToggleHideTranslation: () => void;
  bookmarksCount: number;
  onJumpPage: (page: number) => void;
  onJumpSurah: (surahId: number) => void;
  onJumpJuz: (juz: number) => void;
  onOpenSearch: () => void;
  onOpenBookmarks: () => void;
  onOpenSettings: () => void;
}

const RATES: Array<0.75 | 1 | 1.25 | 1.5> = [0.75, 1, 1.25, 1.5];

export const BlurredDashboard: React.FC<BlurredDashboardProps> = ({
  visible,
  expanded,
  onToggleExpand,
  onClose,
  onInteraction,
  uiLang,
  digitStylePref,
  currentPage,
  currentSurah,
  surahs,
  khatmaEnabled,
  khatmaStartDate,
  readingMode,
  onToggleReadingMode,
  isPlaying,
  isPaused,
  onTogglePlayPause,
  autoScrollMode,
  onChangeAutoScrollMode,
  autoScrollSpeed,
  onChangeAutoScrollSpeed,
  playbackRate,
  onChangePlaybackRate,
  reciterId,
  onChangeReciter,
  audioScope,
  onChangeAudioScope,
  rangeFrom,
  rangeTo,
  onChangeRange,
  hideArabic,
  hideTranslation,
  onToggleHideArabic,
  onToggleHideTranslation,
  bookmarksCount,
  onJumpPage,
  onJumpSurah,
  onJumpJuz,
  onOpenSearch,
  onOpenBookmarks,
  onOpenSettings,
}) => {
  if (!visible) return null;

  const t = TRANSLATIONS[uiLang];
  const digitStyle = resolveDigitStyle(uiLang, digitStylePref);
  const khatma = computeKhatmaProgress(currentPage, khatmaStartDate);

  const khatmaText = khatma.isCompleted
    ? t.app.khatmaCompleted
    : t.app.khatmaLine
        .replace('{page}', formatDigits(khatma.currentPage, digitStyle))
        .replace('{percent}', formatDigits(khatma.percent, digitStyle));

  return (
    <aside
      aria-label="Reading controls"
      onClick={onInteraction}
      onTouchStart={onInteraction}
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-2xl px-2 pb-safe sm:px-4"
    >
      <div className="thw-glass-panel rounded-t-[26px] rounded-b-[18px] border border-[var(--thw-border)] shadow-[0_-12px_40px_-16px_rgba(0,0,0,0.14)] p-4 space-y-3.5 transition-all">
        {/* Status Row: 1-line Khatma progress + More/Less + Close */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="truncate font-medium text-[var(--thw-text-muted)] tabular-nums">
            {khatmaEnabled ? khatmaText : `${t.app.pageLabel} ${formatDigits(currentPage, digitStyle)} / 604`}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleExpand}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[var(--thw-surface-alt)] px-3 text-xs font-semibold text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]"
              aria-expanded={expanded}
            >
              <span>{expanded ? t.app.less : t.app.more}</span>
              {expanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.app.close}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl bg-[var(--thw-surface-alt)] text-[var(--thw-text-muted)] hover:text-[var(--thw-text)]"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Main Row: Large Play/Pause + Follow Recitation / Fixed Speed Switch */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlayPause}
            className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl px-3.5 text-xs sm:text-sm font-semibold transition-colors shrink-0 whitespace-nowrap ${
              isPaused
                ? 'bg-[var(--thw-paused-bg)] text-[var(--thw-paused-text)]'
                : 'bg-[var(--thw-green)] text-white hover:bg-[var(--thw-green-hover)]'
            }`}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
            <span>{isPlaying ? t.app.pause : isPaused ? t.app.pausedState : t.app.play}</span>
          </button>

          <div
            className="flex flex-1 min-w-0 rounded-2xl border border-[var(--thw-border)] bg-[var(--thw-surface-alt)] p-1"
            role="group"
            aria-label="Scroll mode"
          >
            <button
              type="button"
              onClick={() => onChangeAutoScrollMode('follow')}
              className={`flex-1 min-h-[38px] rounded-xl px-2 text-[11px] sm:text-xs font-semibold transition-colors truncate whitespace-nowrap ${
                autoScrollMode === 'follow'
                  ? 'bg-[var(--thw-surface)] text-[var(--thw-green)] shadow-xs'
                  : 'text-[var(--thw-text-muted)]'
              }`}
              aria-pressed={autoScrollMode === 'follow'}
            >
              {t.app.followRecitation}
            </button>
            <button
              type="button"
              onClick={() => onChangeAutoScrollMode('fixed')}
              className={`flex-1 min-h-[38px] rounded-xl px-2 text-[11px] sm:text-xs font-semibold transition-colors truncate whitespace-nowrap ${
                autoScrollMode === 'fixed'
                  ? 'bg-[var(--thw-surface)] text-[var(--thw-green)] shadow-xs'
                  : 'text-[var(--thw-text-muted)]'
              }`}
              aria-pressed={autoScrollMode === 'fixed'}
            >
              {t.app.fixedSpeed}
            </button>
          </div>
        </div>

        {/* Audio Row: Speeds 0.75x - 1.5x & Reciter Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-[var(--thw-surface-alt)] p-0.5">
            {RATES.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => onChangePlaybackRate(rate)}
                className={`min-h-[34px] rounded-lg px-2 text-xs font-semibold tabular-nums transition-colors ${
                  playbackRate === rate
                    ? 'bg-[var(--thw-surface)] text-[var(--thw-green)] shadow-xs'
                    : 'text-[var(--thw-text-muted)]'
                }`}
                aria-pressed={playbackRate === rate}
              >
                ×{formatDigits(rate, digitStyle)}
              </button>
            ))}
          </div>

          <label className="flex-1 min-w-[160px]">
            <span className="sr-only">{t.app.reciterLabel}</span>
            <select
              value={reciterId}
              onChange={(e) => onChangeReciter(Number(e.target.value))}
              className="min-h-[36px] w-full rounded-xl border border-[var(--thw-border)] bg-[var(--thw-surface)] px-3 text-xs font-medium text-[var(--thw-text)]"
            >
              {RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {getReciterDisplayName(r, uiLang)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Fixed Auto-Scroll Speed Slider (6 levels) when Fixed Speed selected */}
        {autoScrollMode === 'fixed' && (
          <div className="flex items-center gap-3 rounded-2xl bg-[var(--thw-surface-alt)] px-3 py-2">
            <label htmlFor="fixed-scroll-speed" className="text-xs font-medium text-[var(--thw-text-muted)] whitespace-nowrap">
              {t.app.speedLabel}
            </label>
            <input
              id="fixed-scroll-speed"
              type="range"
              min={1}
              max={6}
              step={1}
              value={autoScrollSpeed}
              onChange={(e) => onChangeAutoScrollSpeed(Number(e.target.value))}
              className="flex-1 accent-[var(--thw-green)]"
            />
            <span className="text-xs font-semibold tabular-nums text-[var(--thw-green)]">
              {formatDigits(autoScrollSpeed, digitStyle)}/6
            </span>
          </div>
        )}

        {/* Expanded ("Plus") Panel */}
        {expanded && (
          <div className="space-y-3 border-t border-[var(--thw-border)] pt-3 max-h-[45vh] overflow-y-auto">
            {/* Audio Playback Scope (Single / Loop / Range / Continuous) */}
            <div className="space-y-2">
              <div className="grid grid-cols-4 gap-1.5">
                {(['single', 'loop', 'range', 'continuous'] as AudioPlaybackScope[]).map((scope) => (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => onChangeAudioScope(scope)}
                    className={`min-h-[36px] rounded-xl px-2 text-xs font-medium transition-colors ${
                      audioScope === scope
                        ? 'bg-[var(--thw-green-pale)] text-[var(--thw-green)] font-semibold'
                        : 'bg-[var(--thw-surface-alt)] text-[var(--thw-text-muted)]'
                    }`}
                  >
                    {scope === 'single'
                      ? t.app.audioControls.singleVerse
                      : scope === 'loop'
                      ? t.app.audioControls.loopVerse
                      : scope === 'range'
                      ? t.app.audioControls.rangeMode
                      : t.app.audioControls.continuous}
                  </button>
                ))}
              </div>

              {audioScope === 'range' && (
                <div className="flex items-center gap-2 text-xs">
                  <label className="flex items-center gap-1.5 flex-1">
                    <span className="text-[var(--thw-text-muted)]">{t.app.audioControls.fromAyah}</span>
                    <input
                      type="number"
                      min={1}
                      max={currentSurah.versesCount}
                      value={rangeFrom}
                      onChange={(e) => onChangeRange(Math.max(1, Number(e.target.value)), rangeTo)}
                      className="w-full min-h-[36px] rounded-xl border border-[var(--thw-border)] bg-[var(--thw-surface)] px-2 tabular-nums"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 flex-1">
                    <span className="text-[var(--thw-text-muted)]">{t.app.audioControls.toAyah}</span>
                    <input
                      type="number"
                      min={rangeFrom}
                      max={currentSurah.versesCount}
                      value={rangeTo}
                      onChange={(e) =>
                        onChangeRange(rangeFrom, Math.min(currentSurah.versesCount, Math.max(rangeFrom, Number(e.target.value))))
                      }
                      className="w-full min-h-[36px] rounded-xl border border-[var(--thw-border)] bg-[var(--thw-surface)] px-2 tabular-nums"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Jump selectors: Surah / Juz / Page */}
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span className="block text-[11px] font-medium text-[var(--thw-text-muted)]">{t.app.surahLabel}</span>
                <select
                  value={currentSurah.id}
                  onChange={(e) => onJumpSurah(Number(e.target.value))}
                  className="min-h-[40px] w-full rounded-xl border border-[var(--thw-border)] bg-[var(--thw-surface)] px-2 text-xs text-[var(--thw-text)]"
                >
                  {surahs.map((s) => (
                    <option key={s.id} value={s.id}>
                      {formatDigits(s.id, digitStyle)}. {uiLang === 'ar' ? s.nameAr : uiLang === 'fr' ? s.nameFr : s.nameEn}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="block text-[11px] font-medium text-[var(--thw-text-muted)]">{t.app.juzLabel}</span>
                <select
                  value={currentSurah.ayahs.find((a) => a.page === currentPage)?.juz || 1}
                  onChange={(e) => onJumpJuz(Number(e.target.value))}
                  className="min-h-[40px] w-full rounded-xl border border-[var(--thw-border)] bg-[var(--thw-surface)] px-2 text-xs text-[var(--thw-text)] tabular-nums"
                >
                  {Array.from({ length: 30 }, (_, i) => i + 1).map((juz) => (
                    <option key={juz} value={juz}>
                      {t.app.juzLabel} {formatDigits(juz, digitStyle)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="block text-[11px] font-medium text-[var(--thw-text-muted)]">{t.app.pageLabel}</span>
                <select
                  value={currentPage}
                  onChange={(e) => onJumpPage(Number(e.target.value))}
                  className="min-h-[40px] w-full rounded-xl border border-[var(--thw-border)] bg-[var(--thw-surface)] px-2 text-xs text-[var(--thw-text)] tabular-nums"
                >
                  {Array.from({ length: 604 }, (_, i) => i + 1).map((p) => (
                    <option key={p} value={p}>
                      {formatDigits(p, digitStyle)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Action Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onToggleReadingMode}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[var(--thw-surface-alt)] px-3 text-xs font-semibold text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]"
              >
                {readingMode === 'mushaf' ? <ListTree size={16} /> : <BookOpen size={16} />}
                <span>{readingMode === 'mushaf' ? t.app.verseView : t.app.mushafView}</span>
              </button>

              <button
                type="button"
                onClick={onOpenSearch}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[var(--thw-surface-alt)] px-3 text-xs font-semibold text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]"
              >
                <Search size={16} />
                <span>{t.app.search}</span>
              </button>

              <button
                type="button"
                onClick={onOpenBookmarks}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[var(--thw-surface-alt)] px-3 text-xs font-semibold text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]"
              >
                <Bookmark size={16} />
                <span>
                  {t.app.bookmarks} ({formatDigits(bookmarksCount, digitStyle)})
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleHideArabic}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[var(--thw-surface-alt)] px-3 text-xs font-semibold text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]"
              >
                {hideArabic ? <Eye size={16} /> : <EyeOff size={16} />}
                <span>{hideArabic ? t.app.showArabic : t.app.hideArabic}</span>
              </button>

              <button
                type="button"
                onClick={onToggleHideTranslation}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[var(--thw-surface-alt)] px-3 text-xs font-semibold text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]"
              >
                {hideTranslation ? <Eye size={16} /> : <EyeOff size={16} />}
                <span>{hideTranslation ? t.app.showTranslation : t.app.hideTranslation}</span>
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[var(--thw-surface-alt)] px-3 text-xs font-semibold text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]"
              >
                <Settings size={16} />
                <span>{t.app.settings}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

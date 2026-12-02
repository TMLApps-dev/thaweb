import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark as BookmarkIcon, BookText, Play, Share2, X } from 'lucide-react';
import type { UiLang } from '../shared/config/urls';
import { TRANSLATIONS, isRtl } from '../shared/i18n/translations';
import type { AppSettings, Ayah, Bookmark, QuranDataset, ReadingPosition } from '../shared/types/quran';
import { formatDigits, resolveDigitStyle } from '../shared/utils/digits';
import {
  getOfflineSurahs,
  loadBookmarks,
  loadPositionSync,
  loadSettingsSync,
  requestPersistentStorage,
  saveBookmarks,
  savePositionSync,
  saveSettingsSync,
} from './db/indexedDb';
import {
  downloadSurahForOffline,
  fetchChapterTranslation,
  getVerseAudioUrls,
  loadVerifiedQuranDataset,
} from './services/quranData';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePWAInstall } from './hooks/usePWAInstall';
import { MushafPageView } from './components/MushafPageView';
import { VerseByVerseView } from './components/VerseByVerseView';
import { BlurredDashboard, type AudioPlaybackScope } from './components/BlurredDashboard';
import { WordSheet } from './components/WordSheet';
import { TafsirModal } from './components/TafsirModal';
import { BookmarksModal } from './components/BookmarksModal';
import { SearchModal } from './components/SearchModal';
import { SettingsModal } from './components/SettingsModal';
import { ShareVerseModal } from './components/ShareVerseModal';
import { FontTestModal } from './components/FontTestModal';
import { FirstRunHints } from './components/FirstRunHints';

function getInitialQueryLang(): UiLang | undefined {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('lang');
  if (raw === 'fr' || raw === 'ar' || raw === 'en') return raw;
  return undefined;
}

export const ThawebApp: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const loaded = loadSettingsSync(getInitialQueryLang());
    const next = { ...loaded, sessionCount: loaded.sessionCount + 1 };
    saveSettingsSync(next);
    return next;
  });
  const [position, setPosition] = useState<ReadingPosition>(() => loadPositionSync());
  const [dataset, setDataset] = useState<QuranDataset | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [offlineSurahs, setOfflineSurahs] = useState<number[]>([]);
  const [downloadingSurah, setDownloadingSurah] = useState(false);

  // Dashboard & minimal header visibility
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [dashboardExpanded, setDashboardExpanded] = useState(false);
  const [headerPeek, setHeaderPeek] = useState(true);
  const hideTimerRef = useRef<number | null>(null);
  const headerTimerRef = useRef<number | null>(null);

  // Modals & sheets
  const [wordSelection, setWordSelection] = useState<{
    ayah: Ayah;
    wordText: string;
    wordIndex: number;
  } | null>(null);
  const [verseActionsAyah, setVerseActionsAyah] = useState<Ayah | null>(null);
  const [tafsirAyah, setTafsirAyah] = useState<Ayah | null>(null);
  const [shareAyah, setShareAyah] = useState<Ayah | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fontTestOpen, setFontTestOpen] = useState(() => {
    return new URLSearchParams(window.location.search).get('test') === 'fonts';
  });

  // Translations cache in state for active surah + search
  const [translationsMap, setTranslationsMap] = useState<Record<string, string>>({});
  const [translationLoading, setTranslationLoading] = useState(false);

  // Audio & Auto-scroll state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeVerseKey, setActiveVerseKey] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [audioScope, setAudioScope] = useState<AudioPlaybackScope>('continuous');
  const [rangeFrom, setRangeFrom] = useState(1);
  const [rangeTo, setRangeTo] = useState(7);
  const [fixedScrolling, setFixedScrolling] = useState(false);
  const [audioErrorMsg, setAudioErrorMsg] = useState<string | null>(null);

  const isOnline = useOnlineStatus();
  const { hasUpdate, applyUpdate, dismissUpdate } = usePWAInstall();

  const t = TRANSLATIONS[settings.uiLang];
  const rtl = isRtl(settings.uiLang);
  const digitStyle = resolveDigitStyle(settings.uiLang, settings.digitStyle);

  // Apply theme & document lang/dir
  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.uiLang;
    root.dir = rtl ? 'rtl' : 'ltr';
    document.title = t.meta.appTitle;

    const applyThemeClass = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const effectiveDark = settings.theme === 'dark' || (settings.theme === 'auto' && prefersDark);
      root.classList.toggle('dark', effectiveDark);
      root.classList.toggle('theme-sepia', settings.theme === 'sepia');
    };

    applyThemeClass();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', applyThemeClass);
    return () => mq.removeEventListener('change', applyThemeClass);
  }, [settings.theme, settings.uiLang, rtl, t.meta.appTitle]);

  // Brief header peek on startup, then pure fullscreen rest state
  useEffect(() => {
    headerTimerRef.current = window.setTimeout(() => {
      setHeaderPeek(false);
    }, 2800);
    return () => {
      if (headerTimerRef.current) window.clearTimeout(headerTimerRef.current);
    };
  }, []);

  // Load verified dataset, bookmarks, offline status, and request persistent storage
  const initData = useCallback(async () => {
    setLoadError(null);
    try {
      void requestPersistentStorage();
      const [{ dataset: loaded }, savedBookmarks, savedOffline] = await Promise.all([
        loadVerifiedQuranDataset(),
        loadBookmarks(),
        getOfflineSurahs(),
      ]);
      setDataset(loaded);
      setBookmarks(savedBookmarks);
      setOfflineSurahs(savedOffline);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Integrity error');
    }
  }, []);

  useEffect(() => {
    void initData();
  }, [initData]);

  // Auto-dismiss update notice silently after 6s
  useEffect(() => {
    if (!hasUpdate) return;
    const id = window.setTimeout(() => dismissUpdate(), 6000);
    return () => window.clearTimeout(id);
  }, [hasUpdate, dismissUpdate]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettingsSync(next);
      return next;
    });
  }, []);

  const updatePosition = useCallback((nextPos: ReadingPosition) => {
    setPosition(nextPos);
    savePositionSync(nextPos);
  }, []);

  const currentSurah = useMemo(() => {
    if (!dataset) return null;
    return dataset.surahs[position.surah - 1] || dataset.surahs[0];
  }, [dataset, position.surah]);

  // Sync range bounds when surah changes
  useEffect(() => {
    if (!currentSurah) return;
    setRangeFrom(1);
    setRangeTo(Math.min(7, currentSurah.versesCount));
  }, [currentSurah]);

  // Load translation for current surah when in verse mode or sharing
  useEffect(() => {
    if (!currentSurah || !settings.showTranslation) return;
    let active = true;
    setTranslationLoading(true);
    fetchChapterTranslation(currentSurah.id, settings.translationId)
      .then((map) => {
        if (active) setTranslationsMap((prev) => ({ ...prev, ...map }));
      })
      .catch(() => {
        // Keep cached translations if offline
      })
      .finally(() => {
        if (active) setTranslationLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentSurah, settings.translationId, settings.showTranslation]);

  const scheduleAutoHideDashboard = useCallback(() => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    if (!dashboardOpen || dashboardExpanded) return;
    hideTimerRef.current = window.setTimeout(() => {
      setDashboardOpen(false);
    }, 5500);
  }, [dashboardOpen, dashboardExpanded]);

  useEffect(() => {
    scheduleAutoHideDashboard();
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [scheduleAutoHideDashboard]);

  // Hide dashboard automatically when user begins manual scrolling
  useEffect(() => {
    const onScroll = () => {
      if (dashboardOpen && !fixedScrolling) {
        setDashboardOpen(false);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [dashboardOpen, fixedScrolling]);

  // Fixed speed auto-scroll loop
  useEffect(() => {
    if (!fixedScrolling || settings.autoScrollMode !== 'fixed' || isPaused) return;
    const pixelsPerTick = settings.autoScrollSpeed * 0.45;
    let rafId = 0;
    const step = () => {
      window.scrollBy(0, pixelsPerTick);
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [fixedScrolling, settings.autoScrollMode, settings.autoScrollSpeed, isPaused]);

  const bookmarkedKeys = useMemo(() => new Set(bookmarks.map((b) => b.verseKey)), [bookmarks]);

  const toggleBookmark = useCallback(
    async (ayah: Ayah) => {
      const existing = bookmarks.find((b) => b.verseKey === ayah.key);
      const next = existing
        ? bookmarks.filter((b) => b.verseKey !== ayah.key)
        : [
            {
              id: `${ayah.key}-${Date.now()}`,
              verseKey: ayah.key,
              surah: ayah.surah,
              ayah: ayah.ayah,
              page: ayah.page,
              createdAt: Date.now(),
            },
            ...bookmarks,
          ];
      setBookmarks(next);
      await saveBookmarks(next);
    },
    [bookmarks]
  );

  // Page & Jump Navigation
  const goToPage = useCallback(
    (nextPage: number) => {
      if (!dataset) return;
      const clamped = Math.max(1, Math.min(604, nextPage));
      let foundAyah: Ayah | undefined;
      for (const s of dataset.surahs) {
        foundAyah = s.ayahs.find((a) => a.page === clamped);
        if (foundAyah) break;
      }
      if (foundAyah) {
        updatePosition({
          surah: foundAyah.surah,
          ayah: foundAyah.ayah,
          page: clamped,
          juz: foundAyah.juz,
          updatedAt: Date.now(),
        });
      }
      setDashboardOpen(false);
      setHeaderPeek(true);
      if (headerTimerRef.current) window.clearTimeout(headerTimerRef.current);
      headerTimerRef.current = window.setTimeout(() => setHeaderPeek(false), 2400);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [dataset, updatePosition]
  );

  const goToAyah = useCallback(
    (ayah: Ayah) => {
      updatePosition({
        surah: ayah.surah,
        ayah: ayah.ayah,
        page: ayah.page,
        juz: ayah.juz,
        updatedAt: Date.now(),
      });
      setDashboardOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updatePosition]
  );

  const goToSurah = useCallback(
    (surahId: number) => {
      if (!dataset) return;
      const s = dataset.surahs[surahId - 1];
      const first = s?.ayahs[0];
      if (first) goToAyah(first);
    },
    [dataset, goToAyah]
  );

  const goToJuz = useCallback(
    (juzNum: number) => {
      if (!dataset) return;
      for (const s of dataset.surahs) {
        const match = s.ayahs.find((a) => a.juz === juzNum);
        if (match) {
          goToAyah(match);
          return;
        }
      }
    },
    [dataset, goToAyah]
  );

  // Audio playback engine
  const playVerse = useCallback(
    (ayah: Ayah) => {
      if (!dataset) return;
      const [primaryUrl, fallbackUrl] = getVerseAudioUrls(
        settings.reciterId,
        ayah.surah,
        ayah.ayah
      );
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      audio.pause();
      audio.src = primaryUrl;
      audio.playbackRate = settings.playbackRate;
      setActiveVerseKey(ayah.key);
      setIsPlaying(true);
      setIsPaused(false);
      setAudioErrorMsg(null);
      updatePosition({
        surah: ayah.surah,
        ayah: ayah.ayah,
        page: ayah.page,
        juz: ayah.juz,
        updatedAt: Date.now(),
      });

      const handleFail = () => {
        if (audio.src !== fallbackUrl) {
          audio.src = fallbackUrl;
          audio.playbackRate = settings.playbackRate;
          audio.play().catch(() => {
            setIsPlaying(false);
            setIsPaused(true);
            setAudioErrorMsg(t.app.audioError);
          });
        } else {
          setIsPlaying(false);
          setIsPaused(true);
          setAudioErrorMsg(t.app.audioError);
        }
      };

      audio.onerror = handleFail;
      audio.onended = () => {
        if (audioScope === 'single') {
          setIsPlaying(false);
          setIsPaused(false);
          setActiveVerseKey(null);
          return;
        }
        if (audioScope === 'loop') {
          audio.currentTime = 0;
          audio.play().catch(handleFail);
          return;
        }
        const surah = dataset.surahs[ayah.surah - 1];
        if (!surah) return;
        const nextNum = ayah.ayah + 1;
        if (audioScope === 'range') {
          if (nextNum <= rangeTo && nextNum <= surah.versesCount) {
            playVerse(surah.ayahs[nextNum - 1]);
          } else {
            playVerse(surah.ayahs[Math.max(0, rangeFrom - 1)]);
          }
          return;
        }
        // Continuous until end of surah
        if (nextNum <= surah.versesCount) {
          playVerse(surah.ayahs[nextNum - 1]);
        } else {
          setIsPlaying(false);
          setIsPaused(false);
          setActiveVerseKey(null);
        }
      };

      audio.play().catch(handleFail);
    },
    [
      dataset,
      settings.reciterId,
      settings.playbackRate,
      audioScope,
      rangeFrom,
      rangeTo,
      t.app.audioError,
      updatePosition,
    ]
  );

  // Keep playbackRate synced live
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = settings.playbackRate;
    }
  }, [settings.playbackRate]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const handleTogglePlayPause = useCallback(() => {
    if (settings.autoScrollMode === 'fixed') {
      if (!fixedScrolling) {
        setFixedScrolling(true);
        setIsPlaying(true);
        setIsPaused(false);
        setDashboardOpen(false);
      } else {
        setIsPaused((p) => !p);
        setIsPlaying((p) => !p);
      }
      return;
    }

    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      setIsPaused(true);
      return;
    }

    if (isPaused && audioRef.current && activeVerseKey) {
      audioRef.current.play().catch(() => setAudioErrorMsg(t.app.audioError));
      setIsPlaying(true);
      setIsPaused(false);
      return;
    }

    if (currentSurah) {
      const startAyah =
        currentSurah.ayahs.find((a) => a.ayah === position.ayah) ||
        currentSurah.ayahs.find((a) => a.page === position.page) ||
        currentSurah.ayahs[0];
      if (startAyah) playVerse(startAyah);
    }
  }, [
    settings.autoScrollMode,
    fixedScrolling,
    isPlaying,
    isPaused,
    activeVerseKey,
    currentSurah,
    position.ayah,
    position.page,
    playVerse,
    t.app.audioError,
  ]);

  // Center tap: when playing/scrolling, pause playback and open the menu; otherwise toggle the menu
  const handleCenterTap = useCallback(() => {
    if (isPlaying) {
      if (settings.autoScrollMode === 'fixed' && fixedScrolling) {
        setIsPaused(true);
        setIsPlaying(false);
      } else if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
        setIsPaused(true);
      } else {
        setIsPlaying(false);
        setIsPaused(true);
      }
      setDashboardOpen(true);
      setHeaderPeek(true);
      return;
    }
    setDashboardOpen((v) => !v);
    setHeaderPeek(true);
  }, [isPlaying, settings.autoScrollMode, fixedScrolling]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'ArrowLeft') goToPage(position.page + 1);
      if (e.key === 'ArrowRight') goToPage(position.page - 1);
      if (e.key === 'Escape') {
        setDashboardOpen(false);
        setWordSelection(null);
        setVerseActionsAyah(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goToPage, position.page]);

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--thw-bg)] p-6 text-center">
        <div className="max-w-md rounded-3xl border border-[var(--thw-border)] bg-[var(--thw-surface)] p-6 space-y-4">
          <h1 className="text-lg font-semibold text-[var(--thw-text)]">
            {t.app.integrityErrorTitle}
          </h1>
          <p className="text-sm text-[var(--thw-text-muted)]">{t.app.integrityErrorDesc}</p>
          <button
            type="button"
            onClick={() => void initData()}
            className="min-h-[44px] rounded-2xl bg-[var(--thw-green)] px-6 text-sm font-semibold text-white"
          >
            {t.app.retry}
          </button>
        </div>
      </div>
    );
  }

  if (!dataset || !currentSurah) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--thw-bg)] p-6 space-y-4">
        <div className="w-full max-w-xl space-y-4">
          <div className="h-8 w-48 mx-auto animate-pulse rounded-xl bg-[var(--thw-surface-alt)]" />
          <div className="h-6 w-full animate-pulse rounded-xl bg-[var(--thw-surface-alt)]" />
          <div className="h-6 w-11/12 animate-pulse rounded-xl bg-[var(--thw-surface-alt)]" />
          <div className="h-6 w-5/6 animate-pulse rounded-xl bg-[var(--thw-surface-alt)]" />
          <p className="text-center text-xs text-[var(--thw-text-muted)] pt-2">{t.app.loading}</p>
        </div>
      </div>
    );
  }

  const showMinimalHeader = dashboardOpen || headerPeek || settings.readingMode === 'verse';

  return (
    <div
      className="min-h-screen bg-[var(--thw-bg)] text-[var(--thw-text)] transition-colors"
      dir={rtl ? 'rtl' : 'ltr'}
    >
      {/* Minimal 1-line Header (auto-hides on Mushaf page at rest) */}
      <header
        className={`fixed inset-x-0 top-0 z-30 pt-safe transition-opacity duration-200 ${
          showMinimalHeader ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-2 text-xs font-medium text-[var(--thw-text-muted)] bg-[var(--thw-bg)]/85 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setDashboardOpen((v) => !v)}
            className="truncate font-semibold text-[var(--thw-green)] min-h-[36px] flex items-center"
          >
            {formatDigits(currentSurah.id, digitStyle)} ·{' '}
            {settings.uiLang === 'ar'
              ? currentSurah.nameAr
              : settings.uiLang === 'fr'
              ? currentSurah.nameFr
              : currentSurah.nameEn}
          </button>
          <span className="tabular-nums shrink-0">
            {t.app.pageLabel} {formatDigits(position.page, digitStyle)} · {t.app.juzLabel}{' '}
            {formatDigits(position.juz, digitStyle)}
          </span>
        </div>
      </header>

      {/* First-Launch 3 Subtle Hints (shown once) */}
      <FirstRunHints
        visible={!settings.hintsDismissed}
        uiLang={settings.uiLang}
        onDismiss={() => updateSettings({ hintsDismissed: true })}
      />

      {/* Main Reading Canvas */}
      <main>
        {settings.readingMode === 'mushaf' ? (
          <MushafPageView
            page={position.page}
            surahs={dataset.surahs}
            uiLang={settings.uiLang}
            digitStylePref={settings.digitStyle}
            arabicFontSize={settings.arabicFontSize}
            hideArabic={settings.hideArabic}
            activeVerseKey={activeVerseKey}
            bookmarkedKeys={bookmarkedKeys}
            onCenterTap={handleCenterTap}
            onWordTap={(ayah, wordText, wordIndex) =>
              setWordSelection({ ayah, wordText, wordIndex })
            }
            onVerseTap={(ayah) => setVerseActionsAyah(ayah)}
            onChangePage={goToPage}
          />
        ) : (
          <VerseByVerseView
            surah={currentSurah}
            translationsMap={translationsMap}
            translationLoading={translationLoading}
            translationId={settings.translationId}
            showTranslation={settings.showTranslation}
            hideArabic={settings.hideArabic}
            hideTranslation={settings.hideTranslation}
            arabicFontSize={settings.arabicFontSize}
            translationFontSize={settings.translationFontSize}
            uiLang={settings.uiLang}
            digitStylePref={settings.digitStyle}
            activeVerseKey={activeVerseKey}
            bookmarkedKeys={bookmarkedKeys}
            isSurahOffline={offlineSurahs.includes(currentSurah.id)}
            downloadingOffline={downloadingSurah}
            onCenterTap={handleCenterTap}
            onWordTap={(ayah, wordText, wordIndex) =>
              setWordSelection({ ayah, wordText, wordIndex })
            }
            onVerseTap={(ayah) => setVerseActionsAyah(ayah)}
            onDownloadSurah={async () => {
              setDownloadingSurah(true);
              const updated = await downloadSurahForOffline(
                currentSurah,
                settings.translationId,
                settings.reciterId
              );
              setOfflineSurahs(updated);
              setDownloadingSurah(false);
            }}
          />
        )}
      </main>

      {/* Non-blocking Offline Notice */}
      {!isOnline && (
        <div
          role="status"
          className="fixed top-12 inset-x-4 mx-auto max-w-md z-30 rounded-2xl border border-[var(--thw-border)] bg-[var(--thw-surface)] px-4 py-2 text-center text-xs text-[var(--thw-text-muted)] shadow-sm"
        >
          {t.app.offlineBadge}
        </div>
      )}

      {/* Non-blocking Audio Error Notice */}
      {audioErrorMsg && (
        <div
          role="status"
          className="fixed top-14 inset-x-4 mx-auto max-w-md z-40 flex items-center justify-between gap-3 rounded-2xl bg-[var(--thw-paused-bg)] px-4 py-2.5 text-xs font-medium text-[var(--thw-paused-text)] shadow-sm"
        >
          <span>{audioErrorMsg}</span>
          <button
            type="button"
            onClick={() => setAudioErrorMsg(null)}
            aria-label={t.app.close}
            className="shrink-0 p-1"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Discreet Self-Dismissing SW Update Notification */}
      {hasUpdate && (
        <div className="fixed bottom-4 inset-x-4 mx-auto max-w-sm z-40 flex items-center justify-between gap-3 rounded-2xl border border-[var(--thw-border)] bg-[var(--thw-surface)] px-4 py-2.5 text-xs shadow-md">
          <span className="text-[var(--thw-text)]">{t.app.updateAvailable}</span>
          <button
            type="button"
            onClick={applyUpdate}
            className="font-semibold text-[var(--thw-green)] hover:underline"
          >
            {t.app.reloadApp}
          </button>
        </div>
      )}

      {/* Blurred Translucent Dashboard */}
      <BlurredDashboard
        visible={dashboardOpen}
        expanded={dashboardExpanded}
        onToggleExpand={() => setDashboardExpanded((v) => !v)}
        onClose={() => {
          setDashboardOpen(false);
          setDashboardExpanded(false);
        }}
        onInteraction={scheduleAutoHideDashboard}
        uiLang={settings.uiLang}
        digitStylePref={settings.digitStyle}
        currentPage={position.page}
        currentSurah={currentSurah}
        currentAyah={position.ayah}
        surahs={dataset.surahs}
        khatmaEnabled={settings.khatmaEnabled}
        khatmaStartDate={settings.khatmaStartDate}
        readingMode={settings.readingMode}
        onToggleReadingMode={() =>
          updateSettings({
            readingMode: settings.readingMode === 'mushaf' ? 'verse' : 'mushaf',
          })
        }
        isPlaying={isPlaying}
        isPaused={isPaused}
        onTogglePlayPause={handleTogglePlayPause}
        autoScrollMode={settings.autoScrollMode}
        onChangeAutoScrollMode={(mode) => {
          updateSettings({ autoScrollMode: mode });
          if (mode === 'follow') setFixedScrolling(false);
        }}
        autoScrollSpeed={settings.autoScrollSpeed}
        onChangeAutoScrollSpeed={(speed) => updateSettings({ autoScrollSpeed: speed })}
        playbackRate={settings.playbackRate}
        onChangePlaybackRate={(rate) => updateSettings({ playbackRate: rate })}
        reciterId={settings.reciterId}
        onChangeReciter={(id) => updateSettings({ reciterId: id })}
        audioScope={audioScope}
        onChangeAudioScope={setAudioScope}
        rangeFrom={rangeFrom}
        rangeTo={rangeTo}
        onChangeRange={(f, to) => {
          setRangeFrom(f);
          setRangeTo(to);
        }}
        hideArabic={settings.hideArabic}
        hideTranslation={settings.hideTranslation}
        onToggleHideArabic={() => updateSettings({ hideArabic: !settings.hideArabic })}
        onToggleHideTranslation={() =>
          updateSettings({ hideTranslation: !settings.hideTranslation })
        }
        bookmarksCount={bookmarks.length}
        onJumpPage={goToPage}
        onJumpSurah={goToSurah}
        onJumpJuz={goToJuz}
        onOpenSearch={() => {
          setDashboardOpen(false);
          setSearchOpen(true);
        }}
        onOpenBookmarks={() => {
          setDashboardOpen(false);
          setBookmarksOpen(true);
        }}
        onOpenSettings={() => {
          setDashboardOpen(false);
          setSettingsOpen(true);
        }}
      />

      {/* Verse Actions Sheet (when tapping golden circular verse number) */}
      {verseActionsAyah && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/35"
          onClick={() => setVerseActionsAyah(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Actions ${verseActionsAyah.key}`}
        >
          <div
            className="w-full max-w-xl rounded-t-[28px] border-t border-[var(--thw-border)] bg-[var(--thw-surface)] p-5 pb-safe shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--thw-gold)] tabular-nums">
                {formatDigits(verseActionsAyah.surah, digitStyle)}:
                {formatDigits(verseActionsAyah.ayah, digitStyle)}
              </span>
              <button
                type="button"
                onClick={() => setVerseActionsAyah(null)}
                aria-label={t.app.close}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--thw-surface-alt)]"
              >
                <X size={16} />
              </button>
            </div>
            <p className="font-quran text-right text-xl leading-loose text-[var(--thw-text)]" dir="rtl" lang="ar">
              {verseActionsAyah.text}
            </p>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  const a = verseActionsAyah;
                  setVerseActionsAyah(null);
                  setTafsirAyah(a);
                }}
                className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--thw-surface-alt)] text-[11px] font-semibold"
              >
                <BookText size={16} className="text-[var(--thw-green)]" />
                <span>{t.app.wordSheet.actions.tafsir}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const a = verseActionsAyah;
                  setVerseActionsAyah(null);
                  playVerse(a);
                }}
                className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--thw-surface-alt)] text-[11px] font-semibold"
              >
                <Play size={16} className="text-[var(--thw-green)]" />
                <span>{t.app.wordSheet.actions.readFromHere}</span>
              </button>
              <button
                type="button"
                onClick={() => void toggleBookmark(verseActionsAyah)}
                className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--thw-surface-alt)] text-[11px] font-semibold"
              >
                <BookmarkIcon
                  size={16}
                  fill={bookmarkedKeys.has(verseActionsAyah.key) ? 'currentColor' : 'none'}
                  className="text-[var(--thw-green)]"
                />
                <span>
                  {bookmarkedKeys.has(verseActionsAyah.key)
                    ? t.app.wordSheet.actions.bookmarked
                    : t.app.wordSheet.actions.bookmark}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const a = verseActionsAyah;
                  setVerseActionsAyah(null);
                  setShareAyah(a);
                }}
                className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--thw-surface-alt)] text-[11px] font-semibold"
              >
                <Share2 size={16} className="text-[var(--thw-green)]" />
                <span>{t.app.wordSheet.actions.shareImage}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Word Sheet */}
      <WordSheet
        ayah={wordSelection?.ayah || null}
        selectedWordText={wordSelection?.wordText || ''}
        selectedWordIndex={wordSelection?.wordIndex || 1}
        uiLang={settings.uiLang}
        digitStylePref={settings.digitStyle}
        isBookmarked={wordSelection ? bookmarkedKeys.has(wordSelection.ayah.key) : false}
        onClose={() => setWordSelection(null)}
        onOpenTafsir={(a) => setTafsirAyah(a)}
        onReadFromHere={(a) => playVerse(a)}
        onToggleBookmark={(a) => void toggleBookmark(a)}
        onShareVerse={(a) => setShareAyah(a)}
        onAudioError={() => setAudioErrorMsg(t.app.audioError)}
      />

      {/* Tafsir Modal */}
      <TafsirModal
        ayah={tafsirAyah}
        tafsirId={settings.tafsirId}
        uiLang={settings.uiLang}
        digitStylePref={settings.digitStyle}
        onSelectTafsir={(id) => updateSettings({ tafsirId: id })}
        onClose={() => setTafsirAyah(null)}
      />

      {/* Bookmarks Modal */}
      <BookmarksModal
        open={bookmarksOpen}
        bookmarks={bookmarks}
        surahs={dataset.surahs}
        uiLang={settings.uiLang}
        digitStylePref={settings.digitStyle}
        onOpenBookmark={(b) => {
          const s = dataset.surahs[b.surah - 1];
          const a = s?.ayahs[b.ayah - 1];
          if (a) goToAyah(a);
        }}
        onRemoveBookmark={(id) => {
          const next = bookmarks.filter((b) => b.id !== id);
          setBookmarks(next);
          void saveBookmarks(next);
        }}
        onClose={() => setBookmarksOpen(false)}
      />

      {/* Search Modal */}
      <SearchModal
        open={searchOpen}
        surahs={dataset.surahs}
        cachedTranslations={translationsMap}
        uiLang={settings.uiLang}
        digitStylePref={settings.digitStyle}
        onSelectSurah={goToSurah}
        onSelectAyah={goToAyah}
        onClose={() => setSearchOpen(false)}
      />

      {/* Share Verse Image Modal */}
      <ShareVerseModal
        ayah={shareAyah}
        surah={shareAyah ? dataset.surahs[shareAyah.surah - 1] : null}
        translationText={shareAyah ? translationsMap[shareAyah.key] || '' : ''}
        uiLang={settings.uiLang}
        onClose={() => setShareAyah(null)}
      />

      {/* Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        position={position}
        bookmarks={bookmarks}
        onUpdateSettings={updateSettings}
        onImportBackup={async (data) => {
          updatePosition(data.position);
          setBookmarks(data.bookmarks);
          await saveBookmarks(data.bookmarks);
          updateSettings(data.settings);
        }}
        onOpenFontTest={() => {
          setSettingsOpen(false);
          setFontTestOpen(true);
        }}
        onClose={() => setSettingsOpen(false)}
      />

      {/* 20-verse Internal Font Verification Test */}
      <FontTestModal
        open={fontTestOpen}
        dataset={dataset}
        uiLang={settings.uiLang}
        onClose={() => setFontTestOpen(false)}
      />
    </div>
  );
};

export default ThawebApp;

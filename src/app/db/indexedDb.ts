import { getDefaultTranslationId } from '../../shared/data/catalogs';
import type { AppSettings, Bookmark, QuranDataset, ReadingPosition } from '../../shared/types/quran';
import { detectBrowserLang } from '../../shared/i18n/translations';
import type { UiLang } from '../../shared/config/urls';

const DB_NAME = 'thaweb_db';
const DB_VERSION = 1;
const SETTINGS_KEY = 'thaweb_settings_v1';
const POSITION_KEY = 'thaweb_position_v1';

export type StoreName =
  | 'quran_cache'
  | 'translations_cache'
  | 'words_cache'
  | 'tafsirs_cache'
  | 'bookmarks'
  | 'reading_state'
  | 'offline_surahs';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      const stores: StoreName[] = [
        'quran_cache',
        'translations_cache',
        'words_cache',
        'tafsirs_cache',
        'bookmarks',
        'reading_state',
        'offline_surahs',
      ];
      for (const s of stores) {
        if (!db.objectStoreNames.contains(s)) {
          db.createObjectStore(s);
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export async function idbGet<T>(store: StoreName, key: string): Promise<T | undefined> {
  try {
    const db = await openDb();
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return undefined;
  }
}

export async function idbSet<T>(store: StoreName, key: string, value: T): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      const req = tx.objectStore(store).put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Graceful no-op in restricted browsing modes
  }
}

export async function requestPersistentStorage(): Promise<void> {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      await navigator.storage.persist();
    }
  } catch {
    // Ignore unsupported browsers
  }
}

export function getDefaultSettings(initialLang?: UiLang): AppSettings {
  const uiLang = initialLang || detectBrowserLang();
  return {
    uiLang,
    readingMode: 'mushaf',
    theme: 'auto',
    arabicFontSize: 28,
    translationFontSize: 16,
    showTranslation: true,
    hideArabic: false,
    hideTranslation: false,
    translationId: getDefaultTranslationId(uiLang),
    tafsirId: null, // Never impose a tafsir by default
    reciterId: 7, // Mishari Rashid al-Afasy
    playbackRate: 1,
    autoScrollMode: 'follow',
    autoScrollSpeed: 3,
    digitStyle: 'auto',
    khatmaEnabled: true,
    khatmaStartDate: null,
    dailyReminderEnabled: false,
    dailyReminderTime: '08:00',
    hintsDismissed: false,
    sessionCount: 1,
    firstVisitAt: Date.now(),
    ratingPromptDismissed: false,
  };
}

export function loadSettingsSync(queryLang?: UiLang): AppSettings {
  const defaults = getDefaultSettings(queryLang);
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaults));
      return defaults;
    }
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const merged: AppSettings = {
      ...defaults,
      ...parsed,
      uiLang: queryLang || parsed.uiLang || defaults.uiLang,
    };
    return merged;
  } catch {
    return defaults;
  }
}

export function saveSettingsSync(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export const DEFAULT_POSITION: ReadingPosition = {
  surah: 1,
  ayah: 1,
  page: 1,
  juz: 1,
  updatedAt: Date.now(),
};

export function loadPositionSync(): ReadingPosition {
  try {
    const raw = localStorage.getItem(POSITION_KEY);
    if (!raw) return DEFAULT_POSITION;
    const parsed = JSON.parse(raw) as Partial<ReadingPosition>;
    if (
      typeof parsed.surah === 'number' &&
      parsed.surah >= 1 &&
      parsed.surah <= 114 &&
      typeof parsed.page === 'number' &&
      parsed.page >= 1 &&
      parsed.page <= 604
    ) {
      return {
        surah: parsed.surah,
        ayah: typeof parsed.ayah === 'number' && parsed.ayah >= 1 ? parsed.ayah : 1,
        page: parsed.page,
        juz: typeof parsed.juz === 'number' && parsed.juz >= 1 ? parsed.juz : 1,
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      };
    }
  } catch {
    // fallback
  }
  return DEFAULT_POSITION;
}

export function savePositionSync(pos: ReadingPosition): void {
  try {
    localStorage.setItem(POSITION_KEY, JSON.stringify(pos));
  } catch {
    // ignore
  }
  void idbSet('reading_state', 'last_position', pos);
}

export async function loadBookmarks(): Promise<Bookmark[]> {
  const list = await idbGet<Bookmark[]>('bookmarks', 'list');
  if (Array.isArray(list)) return list;
  try {
    const fallback = localStorage.getItem('thaweb_bookmarks_v1');
    if (fallback) return JSON.parse(fallback) as Bookmark[];
  } catch {
    // ignore
  }
  return [];
}

export async function saveBookmarks(list: Bookmark[]): Promise<void> {
  await idbSet('bookmarks', 'list', list);
  try {
    localStorage.setItem('thaweb_bookmarks_v1', JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function getCachedDataset(): Promise<QuranDataset | undefined> {
  return idbGet<QuranDataset>('quran_cache', 'uthmani_v1');
}

export async function setCachedDataset(dataset: QuranDataset): Promise<void> {
  await idbSet('quran_cache', 'uthmani_v1', dataset);
}

export async function getOfflineSurahs(): Promise<number[]> {
  return (await idbGet<number[]>('offline_surahs', 'ids')) || [];
}

export async function markSurahOffline(surahId: number): Promise<number[]> {
  const current = await getOfflineSurahs();
  if (!current.includes(surahId)) {
    const next = [...current, surahId].sort((a, b) => a - b);
    await idbSet('offline_surahs', 'ids', next);
    return next;
  }
  return current;
}

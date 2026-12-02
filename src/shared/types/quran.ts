import type { UiLang } from '../config/urls';

export interface Ayah {
  id: number;
  key: string;
  surah: number;
  ayah: number;
  text: string;
  page: number;
  juz: number;
  hizbQuarter: number;
  sajda: boolean;
}

export interface Surah {
  id: number;
  nameAr: string;
  nameSimple: string;
  nameFr: string;
  nameEn: string;
  revelationPlace: 'makkah' | 'madinah' | string;
  bismillahPre: boolean;
  versesCount: number;
  pages: [number, number];
  ayahs: Ayah[];
}

export interface QuranDataset {
  source: string;
  version: string;
  surahCount: number;
  ayahCount: number;
  expectedCounts: number[];
  sha256: string;
  surahs: Surah[];
}

export interface TranslationEdition {
  id: number;
  name: string;
  authorName: string;
  language: 'fr' | 'en' | 'ar';
  languageLabel: string;
  licenseNote: string;
}

export interface TafsirEdition {
  id: number;
  name: string;
  authorName: string;
  language: 'ar' | 'en';
  languageLabel: string;
  slug: string;
}

export interface Reciter {
  id: number;
  nameEn: string;
  nameFr: string;
  nameAr: string;
  style?: string;
  quranComFolder: string;
  everyAyahFolder: string;
}

export interface WordGloss {
  position: number;
  textUthmani: string;
  translationText: string;
  translationLanguage: string;
  transliteration: string;
  audioUrl: string | null;
  grammarSummary: string;
  charType: 'word' | 'end' | string;
}

export interface Bookmark {
  id: string;
  verseKey: string;
  surah: number;
  ayah: number;
  page: number;
  createdAt: number;
  note?: string;
}

export interface ReadingPosition {
  surah: number;
  ayah: number;
  page: number;
  juz: number;
  updatedAt: number;
}

export type ReadingMode = 'mushaf' | 'verse';
export type ThemeMode = 'auto' | 'light' | 'dark' | 'sepia';
export type DigitStyle = 'auto' | 'western' | 'arabic';
export type AutoScrollMode = 'follow' | 'fixed';

export interface AppSettings {
  uiLang: UiLang;
  readingMode: ReadingMode;
  theme: ThemeMode;
  arabicFontSize: number;
  translationFontSize: number;
  showTranslation: boolean;
  hideArabic: boolean;
  hideTranslation: boolean;
  translationId: number;
  tafsirId: number | null;
  reciterId: number;
  playbackRate: 0.75 | 1 | 1.25 | 1.5;
  autoScrollMode: AutoScrollMode;
  autoScrollSpeed: number; // 1 to 6
  digitStyle: DigitStyle;
  khatmaEnabled: boolean;
  khatmaStartDate: string | null;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string;
  hintsDismissed: boolean;
  sessionCount: number;
  firstVisitAt: number;
  ratingPromptDismissed: boolean;
}

export interface ExportBackupV1 {
  schema: 'thaweb.backup.v1';
  exportedAt: string;
  position: ReadingPosition;
  bookmarks: Bookmark[];
  settings: Partial<AppSettings>;
}

import type { Reciter, TafsirEdition, TranslationEdition } from '../types/quran';

export const TRANSLATION_EDITIONS: TranslationEdition[] = [
  {
    id: 31,
    name: 'Muhammad Hamidullah',
    authorName: 'Muhammad Hamidullah',
    language: 'fr',
    languageLabel: 'Français',
    licenseNote: 'Quran.com API v4',
  },
  {
    id: 136,
    name: 'Montada Islamic Foundation',
    authorName: 'Montada Islamic Foundation',
    language: 'fr',
    languageLabel: 'Français',
    licenseNote: 'Quran.com API v4',
  },
  {
    id: 779,
    name: 'Rashid Maash',
    authorName: 'Rashid Maash',
    language: 'fr',
    languageLabel: 'Français',
    licenseNote: 'Quran.com API v4',
  },
  {
    id: 85,
    name: 'M.A.S. Abdel Haleem',
    authorName: 'Abdul Haleem',
    language: 'en',
    languageLabel: 'English',
    licenseNote: 'Quran.com API v4',
  },
  {
    id: 84,
    name: 'T. Usmani',
    authorName: 'Mufti Taqi Usmani',
    language: 'en',
    languageLabel: 'English',
    licenseNote: 'Quran.com API v4',
  },
  {
    id: 19,
    name: 'M. Pickthall',
    authorName: 'Mohammed Marmaduke William Pickthall',
    language: 'en',
    languageLabel: 'English',
    licenseNote: 'Quran.com API v4',
  },
];

/**
 * Only languages genuinely available in the verified Quran.com v4 / spa5k tafsir catalog.
 * Note: French tafsir is intentionally omitted because no verified French edition exists in the source.
 */
export const TAFSIR_EDITIONS: TafsirEdition[] = [
  {
    id: 16,
    name: 'التفسير الميسر',
    authorName: 'مجمع الملك فهد',
    language: 'ar',
    languageLabel: 'العربية',
    slug: 'ar-tafsir-muyassar',
  },
  {
    id: 91,
    name: 'تفسير السعدي',
    authorName: 'عبد الرحمن السعدي',
    language: 'ar',
    languageLabel: 'العربية',
    slug: 'ar-tafseer-al-saddi',
  },
  {
    id: 14,
    name: 'تفسير ابن كثير',
    authorName: 'الحافظ ابن كثير',
    language: 'ar',
    languageLabel: 'العربية',
    slug: 'ar-tafsir-ibn-kathir',
  },
  {
    id: 15,
    name: 'تفسير الطبري',
    authorName: 'الإمام الطبري',
    language: 'ar',
    languageLabel: 'العربية',
    slug: 'ar-tafsir-al-tabari',
  },
  {
    id: 90,
    name: 'تفسير القرطبي',
    authorName: 'الإمام القرطبي',
    language: 'ar',
    languageLabel: 'العربية',
    slug: 'ar-tafseer-al-qurtubi',
  },
  {
    id: 169,
    name: 'Ibn Kathir (Abridged)',
    authorName: 'Hafiz Ibn Kathir',
    language: 'en',
    languageLabel: 'English',
    slug: 'en-tafisr-ibn-kathir',
  },
  {
    id: 168,
    name: "Ma'arif al-Qur'an",
    authorName: 'Mufti Muhammad Shafi',
    language: 'en',
    languageLabel: 'English',
    slug: 'en-tafsir-maarif-ul-quran',
  },
  {
    id: 817,
    name: 'Tazkirul Quran',
    authorName: 'Maulana Wahiduddin Khan',
    language: 'en',
    languageLabel: 'English',
    licenseNote: 'Quran.com API v4',
    slug: 'en-tazkirul-quran',
  } as TafsirEdition,
];

export const RECITERS: Reciter[] = [
  {
    id: 7,
    nameEn: 'Mishari Rashid al-Afasy',
    nameFr: 'Mishari Rashid al-Afasy',
    nameAr: 'مشاري راشد العفاسي',
    quranComFolder: 'Alafasy/mp3',
    everyAyahFolder: 'Alafasy_128kbps',
  },
  {
    id: 6,
    nameEn: 'Mahmoud Khalil Al-Husary',
    nameFr: 'Mahmoud Khalil Al-Houssari',
    nameAr: 'محمود خليل الحصري',
    quranComFolder: 'Husary/mp3',
    everyAyahFolder: 'Husary_128kbps',
  },
  {
    id: 2,
    nameEn: 'AbdulBaset AbdulSamad (Murattal)',
    nameFr: 'Abdelbasset Abdessamad (Murattal)',
    nameAr: 'عبد الباسط عبد الصمد (مرتل)',
    style: 'Murattal',
    quranComFolder: 'AbdulBaset/Murattal/mp3',
    everyAyahFolder: 'Abdul_Basit_Murattal_192kbps',
  },
  {
    id: 9,
    nameEn: 'Mohamed Siddiq al-Minshawi (Murattal)',
    nameFr: 'Mohammed Siddiq al-Minshawi (Murattal)',
    nameAr: 'محمد صديق المنشاوي (مرتل)',
    style: 'Murattal',
    quranComFolder: 'Minshawi/Murattal/mp3',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
  },
  {
    id: 3,
    nameEn: 'Abdur-Rahman as-Sudais',
    nameFr: 'Abdur-Rahman as-Soudaïs',
    nameAr: 'عبد الرحمن السديس',
    quranComFolder: 'Sudais/mp3',
    everyAyahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
  },
];

export function getDefaultTranslationId(lang: 'fr' | 'ar' | 'en'): number {
  if (lang === 'fr') return 31; // Muhammad Hamidullah
  return 85; // M.A.S. Abdel Haleem
}

export function getReciterDisplayName(reciter: Reciter, lang: 'fr' | 'ar' | 'en'): string {
  if (lang === 'ar') return reciter.nameAr;
  if (lang === 'fr') return reciter.nameFr;
  return reciter.nameEn;
}

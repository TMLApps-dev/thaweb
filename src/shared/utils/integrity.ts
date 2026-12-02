import type { QuranDataset, Surah } from '../types/quran';

export const EXPECTED_SURAH_COUNT = 114;
export const EXPECTED_TOTAL_VERSES = 6236;
export const EXPECTED_TOTAL_PAGES = 604;

// Standard Hafs / Madani Mushaf verse counts for Surahs 1..114
export const EXPECTED_SURAH_COUNTS: readonly number[] = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109,
  123, 111, 43, 52, 99, 128, 111, 110, 98, 135,
  112, 78, 118, 64, 77, 227, 93, 88, 69, 60,
  34, 30, 73, 54, 45, 83, 182, 88, 75, 85,
  54, 53, 89, 59, 37, 35, 38, 29, 18, 45,
  60, 49, 62, 55, 78, 96, 29, 22, 24, 13,
  14, 11, 11, 18, 12, 12, 30, 52, 52, 44,
  28, 28, 20, 56, 40, 31, 50, 40, 46, 42,
  29, 19, 36, 25, 22, 17, 19, 26, 30, 20,
  15, 21, 11, 8, 8, 19, 5, 8, 8, 11,
  11, 8, 3, 9, 5, 4, 7, 3, 6, 3,
  5, 4, 5, 6,
];

export interface IntegrityResult {
  valid: boolean;
  surahCount: number;
  ayahCount: number;
  errors: string[];
}

export function verifyQuranCounts(surahs: Surah[]): IntegrityResult {
  const errors: string[] = [];

  if (!Array.isArray(surahs)) {
    return { valid: false, surahCount: 0, ayahCount: 0, errors: ['Surahs array missing'] };
  }

  if (surahs.length !== EXPECTED_SURAH_COUNT) {
    errors.push(`Expected ${EXPECTED_SURAH_COUNT} surahs, got ${surahs.length}`);
  }

  let totalAyahs = 0;
  for (let i = 0; i < EXPECTED_SURAH_COUNT; i++) {
    const surah = surahs[i];
    if (!surah) {
      errors.push(`Missing surah ${i + 1}`);
      continue;
    }
    const expected = EXPECTED_SURAH_COUNTS[i];
    const actual = Array.isArray(surah.ayahs) ? surah.ayahs.length : 0;
    totalAyahs += actual;
    if (surah.id !== i + 1) {
      errors.push(`Surah index ${i} has id ${surah.id}`);
    }
    if (actual !== expected) {
      errors.push(`Surah ${i + 1} expected ${expected} ayahs, got ${actual}`);
    }
    for (let j = 0; j < actual; j++) {
      const ayah = surah.ayahs[j];
      if (!ayah.text || ayah.text.trim().length === 0) {
        errors.push(`Empty text at ${i + 1}:${j + 1}`);
      }
    }
  }

  if (totalAyahs !== EXPECTED_TOTAL_VERSES) {
    errors.push(`Expected ${EXPECTED_TOTAL_VERSES} total verses, got ${totalAyahs}`);
  }

  return {
    valid: errors.length === 0,
    surahCount: surahs.length,
    ayahCount: totalAyahs,
    errors,
  };
}

export async function verifyDatasetIntegrity(
  dataset: QuranDataset,
  hashFn?: (input: string) => Promise<string>
): Promise<IntegrityResult> {
  const countCheck = verifyQuranCounts(dataset.surahs);
  if (!countCheck.valid) {
    return countCheck;
  }

  if (dataset.sha256 && hashFn) {
    const computed = await hashFn(JSON.stringify(dataset.surahs));
    if (computed !== dataset.sha256) {
      return {
        ...countCheck,
        valid: false,
        errors: [...countCheck.errors, `Checksum mismatch: expected ${dataset.sha256}, got ${computed}`],
      };
    }
  }

  return countCheck;
}

export async function sha256Browser(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

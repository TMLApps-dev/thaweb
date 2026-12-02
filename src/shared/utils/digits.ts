import type { UiLang } from '../config/urls';
import type { DigitStyle } from '../types/quran';

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export function resolveDigitStyle(uiLang: UiLang, preference: DigitStyle): 'western' | 'arabic' {
  if (preference === 'western') return 'western';
  if (preference === 'arabic') return 'arabic';
  return uiLang === 'ar' ? 'arabic' : 'western';
}

export function formatDigits(value: number | string, style: 'western' | 'arabic'): string {
  const str = String(value);
  if (style === 'western') return str;
  return str.replace(/[0-9]/g, (d) => ARABIC_INDIC_DIGITS[Number(d)]);
}

export function formatAyahEndMarker(ayahNumber: number, style: 'western' | 'arabic'): string {
  return formatDigits(ayahNumber, style);
}

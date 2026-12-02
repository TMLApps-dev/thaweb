import React from 'react';
import { Pause, Play, SlidersHorizontal } from 'lucide-react';
import type { UiLang } from '../../shared/config/urls';
import fatihaData from '../../shared/data/fatiha-preview.json';

interface HeroPhoneMockupProps {
  lang: UiLang;
}

const SAMPLE_TRANSLATIONS: Record<UiLang, string[]> = {
  fr: [
    'Au nom d’Allah, le Tout Miséricordieux, le Très Miséricordieux.',
    'Louange à Allah, Seigneur de l’univers.',
    'Le Tout Miséricordieux, le Très Miséricordieux,',
    'Maître du Jour de la rétribution.',
  ],
  en: [
    'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
    'All praise is due to Allah, Lord of the worlds.',
    'The Entirely Merciful, the Especially Merciful,',
    'Sovereign of the Day of Recompense.',
  ],
  ar: [
    'سورة الفاتحة — مكية · الصفحة ١ · الجزء ١',
    'عرض المصحف الكامل مع التلاوة والتمرير الهادئ',
    '',
    '',
  ],
};

export const HeroPhoneMockup: React.FC<HeroPhoneMockupProps> = ({ lang }) => {
  const verses = fatihaData.surah.ayahs.slice(0, 4);
  const trLines = SAMPLE_TRANSLATIONS[lang];

  return (
    <div
      className="relative mx-auto w-full max-w-[320px] rounded-[36px] border-[6px] border-[#1B1F1D] bg-[#F9F8F4] shadow-[0_24px_60px_-24px_rgba(20,81,62,0.22)] overflow-hidden"
      aria-label="Thaweb reading screen preview"
    >
      {/* Top Speaker Notch */}
      <div className="flex items-center justify-center pt-2.5 pb-1.5 bg-[#F9F8F4]">
        <div className="h-1.5 w-14 rounded-full bg-[#E5E1D6]" />
      </div>

      {/* Minimal 1-line Header inside Mockup */}
      <div className="flex items-center justify-between px-4 py-1.5 text-[11px] font-medium text-[#6B6F6B] border-b border-[#E5E1D6]/70">
        <span className="text-[#14513E] font-semibold">
          {lang === 'ar' ? '١ · الفاتحة' : '1 · Al-Fatihah'}
        </span>
        <span className="tabular-nums">
          {lang === 'ar' ? 'ص ١ · ج ١' : 'p. 1 · Juz 1'}
        </span>
      </div>

      {/* Fullscreen Quran Content Preview */}
      <div className="px-4 pt-3 pb-28 space-y-2.5 bg-[#F9F8F4]">
        <div className="rounded-xl border border-[#B08A3E]/40 bg-[#F2EFE8]/70 py-1.5 px-3 text-center">
          <span className="font-quran text-base text-[#14513E]" dir="rtl" lang="ar">
            سُورَةُ ٱلْفَاتِحَةِ
          </span>
        </div>

        <div className="space-y-2.5">
          {verses.map((v, idx) => (
            <div key={v.key} className="space-y-1">
              <p
                className="font-quran text-right text-[18px] leading-[1.95] text-[#1B1F1D]"
                dir="rtl"
                lang="ar"
              >
                {v.text}{' '}
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#B08A3E] text-[10px] font-sans font-semibold text-[#B08A3E] align-middle">
                  {v.ayah}
                </span>
              </p>
              {lang !== 'ar' && trLines[idx] && (
                <p className="text-[11.5px] leading-snug text-[#6B6F6B]">{trLines[idx]}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Blurred Bottom Dashboard Overlay */}
      <div className="absolute inset-x-2 bottom-2 rounded-[22px] border border-[#E5E1D6] bg-white/85 backdrop-blur-md p-3 shadow-sm">
        <div className="flex items-center justify-between text-[10px] font-medium text-[#6B6F6B] mb-2">
          <span className="tabular-nums">
            {lang === 'ar' ? 'صفحة ١ / ٦٠٤ · ١٪' : 'Page 1 / 604 · 1%'}
          </span>
          <span className="text-[#14513E] font-semibold">
            {lang === 'ar' ? 'المزيد' : lang === 'en' ? 'More' : 'Plus'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14513E] text-white shrink-0">
            <Play size={14} fill="currentColor" />
          </div>
          <div className="flex-1 flex items-center justify-between rounded-xl bg-[#F2EFE8] px-2.5 py-1.5 text-[10px] font-medium">
            <span className="text-[#14513E] font-semibold">
              {lang === 'ar' ? 'تتبّع التلاوة' : lang === 'en' ? 'Follow audio' : 'Suivre audio'}
            </span>
            <span className="text-[#6B6F6B] tabular-nums">×1</span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E3EAE5] text-[#14513E] shrink-0">
            <SlidersHorizontal size={14} />
          </div>
        </div>
      </div>
    </div>
  );
};

// Keep Pause imported for potential paused variant usage
void Pause;

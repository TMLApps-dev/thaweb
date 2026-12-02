import { RECITERS } from '../../shared/data/catalogs';
import type { QuranDataset, Surah, WordGloss } from '../../shared/types/quran';
import { sha256Browser, verifyDatasetIntegrity } from '../../shared/utils/integrity';
import { sanitizeTafsirHtml, stripHtmlToText } from '../../shared/utils/sanitize';
import { getCachedDataset, idbGet, idbSet, markSurahOffline, setCachedDataset } from '../db/indexedDb';

const QURAN_API_DIRECT = 'https://api.quran.com/api/v4';
const QURAN_API_RELAY = '/api/quran';

async function fetchQuranJson<T>(apiPath: string): Promise<T> {
  try {
    const res = await fetch(`${QURAN_API_DIRECT}${apiPath}`, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) return (await res.json()) as T;
  } catch {
    // Fall back to server relay on CORS/network glitch
  }
  const relayRes = await fetch(`${QURAN_API_RELAY}${apiPath}`, {
    headers: { Accept: 'application/json' },
  });
  if (!relayRes.ok) {
    throw new Error(`Quran data request failed (${relayRes.status})`);
  }
  return (await relayRes.json()) as T;
}

export async function loadVerifiedQuranDataset(): Promise<{
  dataset: QuranDataset;
  checksumValid: boolean;
}> {
  let dataset = await getCachedDataset();

  if (!dataset) {
    const res = await fetch('/data/quran-uthmani.json');
    if (!res.ok) {
      throw new Error('Unable to load Uthmani Quran dataset');
    }
    dataset = (await res.json()) as QuranDataset;
    const check = await verifyDatasetIntegrity(dataset, sha256Browser);
    if (!check.valid) {
      throw new Error(`Quran integrity verification failed: ${check.errors.join('; ')}`);
    }
    await setCachedDataset(dataset);
    return { dataset, checksumValid: true };
  }

  const check = await verifyDatasetIntegrity(dataset, sha256Browser);
  if (!check.valid) {
    // Re-fetch clean static JSON if local cache was corrupted
    const res = await fetch('/data/quran-uthmani.json');
    if (!res.ok) throw new Error('Integrity failed and offline fallback unavailable');
    const fresh = (await res.json()) as QuranDataset;
    const freshCheck = await verifyDatasetIntegrity(fresh, sha256Browser);
    if (!freshCheck.valid) {
      throw new Error(`Quran integrity verification failed: ${freshCheck.errors.join('; ')}`);
    }
    await setCachedDataset(fresh);
    return { dataset: fresh, checksumValid: true };
  }

  return { dataset, checksumValid: true };
}

export async function fetchChapterTranslation(
  surahId: number,
  translationId: number
): Promise<Record<string, string>> {
  const cacheKey = `${translationId}:surah:${surahId}`;
  const cached = await idbGet<Record<string, string>>('translations_cache', cacheKey);
  if (cached && Object.keys(cached).length > 0) {
    return cached;
  }

  interface ApiVerseTr {
    verse_key: string;
    translations?: Array<{ text: string }>;
  }
  const data = await fetchQuranJson<{ verses: ApiVerseTr[] }>(
    `/verses/by_chapter/${surahId}?translations=${translationId}&per_page=300`
  );

  const map: Record<string, string> = {};
  for (const v of data.verses || []) {
    const raw = v.translations?.[0]?.text || '';
    map[v.verse_key] = stripHtmlToText(raw);
  }
  if (Object.keys(map).length > 0) {
    await idbSet('translations_cache', cacheKey, map);
  }
  return map;
}

export async function fetchVerseWords(verseKey: string, uiLang: string): Promise<WordGloss[]> {
  const cacheKey = `${verseKey}:${uiLang}`;
  const cached = await idbGet<WordGloss[]>('words_cache', cacheKey);
  if (cached && cached.length > 0) {
    return cached;
  }

  interface ApiWord {
    position: number;
    char_type_name: string;
    text_uthmani?: string;
    text?: string;
    audio_url?: string | null;
    translation?: { text?: string; language_name?: string };
    transliteration?: { text?: string };
  }

  const data = await fetchQuranJson<{ verse: { words?: ApiWord[] } }>(
    `/verses/by_key/${encodeURIComponent(verseKey)}?words=true&language=${uiLang}&word_fields=text_uthmani,char_type_name`
  );

  const rawWords = data.verse?.words || [];
  const words: WordGloss[] = rawWords
    .filter((w) => w.char_type_name === 'word')
    .map((w) => ({
      position: w.position,
      textUthmani: w.text_uthmani || w.text || '',
      translationText: w.translation?.text || '',
      translationLanguage: w.translation?.language_name || 'english',
      transliteration: w.transliteration?.text || '',
      audioUrl: w.audio_url ? `https://audio.qurancdn.com/${w.audio_url}` : null,
      grammarSummary: `Word #${w.position} · ${verseKey} · Uthmani token (${w.transliteration?.text || '—'})`,
      charType: w.char_type_name,
    }));

  if (words.length > 0) {
    await idbSet('words_cache', cacheKey, words);
  }
  return words;
}

export async function fetchVerseTafsir(
  tafsirId: number,
  verseKey: string
): Promise<{ textHtml: string; resourceName: string }> {
  const cacheKey = `${tafsirId}:${verseKey}`;
  const cached = await idbGet<{ textHtml: string; resourceName: string }>('tafsirs_cache', cacheKey);
  if (cached) return cached;

  const data = await fetchQuranJson<{
    tafsir?: { text?: string; resource_name?: string };
  }>(`/tafsirs/${tafsirId}/by_ayah/${encodeURIComponent(verseKey)}`);

  const textHtml = sanitizeTafsirHtml(data.tafsir?.text || '');
  const resourceName = data.tafsir?.resource_name || '';
  const payload = { textHtml, resourceName };
  if (textHtml) {
    await idbSet('tafsirs_cache', cacheKey, payload);
  }
  return payload;
}

export function getVerseAudioUrls(reciterId: number, surah: number, ayah: number): [string, string] {
  const reciter = RECITERS.find((r) => r.id === reciterId) || RECITERS[0];
  const padded = `${String(surah).padStart(3, '0')}${String(ayah).padStart(3, '0')}`;
  return [
    `https://verses.quran.com/${reciter.quranComFolder}/${padded}.mp3`,
    `https://everyayah.com/data/${reciter.everyAyahFolder}/${padded}.mp3`,
  ];
}

export async function downloadSurahForOffline(
  surah: Surah,
  translationId: number,
  reciterId: number
): Promise<number[]> {
  // 1. Ensure translation for the surah is cached in IndexedDB
  try {
    await fetchChapterTranslation(surah.id, translationId);
  } catch {
    // Allow partial offline preparation if translation server unreachable
  }

  // 2. Ask the scoped /app/ Service Worker to cache audio files for this surah
  const audioUrls = surah.ayahs.map((a) => getVerseAudioUrls(reciterId, surah.id, a.ayah)[0]);
  if ('serviceWorker' in navigator) {
    const reg = await navigator.serviceWorker.getRegistration('/app/');
    reg?.active?.postMessage({
      type: 'CACHE_AUDIO_URLS',
      urls: audioUrls,
    });
  }

  return markSurahOffline(surah.id);
}

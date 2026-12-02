import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import {
  EXPECTED_SURAH_COUNT,
  EXPECTED_TOTAL_VERSES,
  verifyDatasetIntegrity,
  verifyQuranCounts,
} from './integrity';
import { computeKhatmaProgress } from './khatma';
import { sanitizeTafsirHtml, stripHtmlToText } from './sanitize';
import { buildExportBackup, parseAndValidateBackup } from './backup';
import { formatDigits, resolveDigitStyle } from './digits';
import type { AppSettings, QuranDataset } from '../types/quran';

test('static quran-uthmani.json passes 114 surahs, 6236 verses, per-surah counts, and SHA-256 checksum', async () => {
  const filePath = path.resolve(process.cwd(), 'public/data/quran-uthmani.json');
  const raw = fs.readFileSync(filePath, 'utf8');
  const dataset = JSON.parse(raw) as QuranDataset;

  const result = await verifyDatasetIntegrity(dataset, async (input) =>
    crypto.createHash('sha256').update(input).digest('hex')
  );

  assert.equal(result.valid, true, `Integrity errors: ${result.errors.join(', ')}`);
  assert.equal(result.surahCount, EXPECTED_SURAH_COUNT);
  assert.equal(result.ayahCount, EXPECTED_TOTAL_VERSES);
});

test('verifyQuranCounts rejects corrupted surah counts', () => {
  const result = verifyQuranCounts([]);
  assert.equal(result.valid, false);
  assert.ok(result.errors.length > 0);
});

test('computeKhatmaProgress calculates pages, percent, and day without negative values', () => {
  const p = computeKhatmaProgress(323, '2026-12-01T00:00:00.000Z', new Date('2026-12-05T12:00:00.000Z'));
  assert.equal(p.currentPage, 323);
  assert.equal(p.totalPages, 604);
  assert.equal(p.percent, 53);
  assert.equal(p.pagesRemaining, 281);
  assert.equal(p.dayOfPlan, 5);
  assert.equal(p.isCompleted, false);

  const done = computeKhatmaProgress(604, null);
  assert.equal(done.percent, 100);
  assert.equal(done.isCompleted, true);
});

test('sanitizeTafsirHtml strips scripts, event handlers, and unsafe tags while preserving safe prose', () => {
  const dirty =
    '<p onclick="alert(1)">Explication <script>evil()</script><span class="green" onmouseover="x()">سورة</span><iframe src="x"></iframe></p>';
  const clean = sanitizeTafsirHtml(dirty);
  assert.equal(clean, '<p>Explication <span>سورة</span></p>');
  assert.equal(stripHtmlToText(clean), 'Explication سورة');
});

test('export and import backup round-trips position, bookmarks, and settings safely', () => {
  const settings: AppSettings = {
    uiLang: 'fr',
    readingMode: 'mushaf',
    theme: 'auto',
    arabicFontSize: 28,
    translationFontSize: 16,
    showTranslation: true,
    hideArabic: false,
    hideTranslation: false,
    translationId: 31,
    tafsirId: 16,
    reciterId: 7,
    playbackRate: 1,
    autoScrollMode: 'follow',
    autoScrollSpeed: 3,
    digitStyle: 'auto',
    khatmaEnabled: true,
    khatmaStartDate: '2026-12-01',
    dailyReminderEnabled: false,
    dailyReminderTime: '08:00',
    hintsDismissed: true,
    sessionCount: 2,
    firstVisitAt: 1700000000000,
    ratingPromptDismissed: false,
  };

  const backup = buildExportBackup(
    { surah: 18, ayah: 10, page: 294, juz: 15, updatedAt: 1700000001000 },
    [{ id: 'b1', verseKey: '18:10', surah: 18, ayah: 10, page: 294, createdAt: 1700000001000 }],
    settings
  );

  const parsed = parseAndValidateBackup(JSON.stringify(backup));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.position.page, 294);
    assert.equal(parsed.data.bookmarks.length, 1);
    assert.equal(parsed.data.bookmarks[0].verseKey, '18:10');
  }

  const invalid = parseAndValidateBackup('{"schema":"wrong"}');
  assert.equal(invalid.ok, false);
});

test('formatDigits respects single digit style per language', () => {
  assert.equal(resolveDigitStyle('ar', 'auto'), 'arabic');
  assert.equal(resolveDigitStyle('fr', 'auto'), 'western');
  assert.equal(formatDigits(323, 'arabic'), '٣٢٣');
  assert.equal(formatDigits(323, 'western'), '323');
});

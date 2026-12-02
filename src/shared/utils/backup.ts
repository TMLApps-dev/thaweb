import type { AppSettings, Bookmark, ExportBackupV1, ReadingPosition } from '../types/quran';

export function buildExportBackup(
  position: ReadingPosition,
  bookmarks: Bookmark[],
  settings: AppSettings
): ExportBackupV1 {
  return {
    schema: 'thaweb.backup.v1',
    exportedAt: new Date().toISOString(),
    position,
    bookmarks,
    settings,
  };
}

export function parseAndValidateBackup(rawJson: string): {
  ok: true;
  data: ExportBackupV1;
} | {
  ok: false;
  error: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON file' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Backup must be a JSON object' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.schema !== 'thaweb.backup.v1') {
    return { ok: false, error: 'Unsupported backup schema' };
  }

  const pos = obj.position as Record<string, unknown> | undefined;
  if (
    !pos ||
    typeof pos.surah !== 'number' ||
    pos.surah < 1 ||
    pos.surah > 114 ||
    typeof pos.ayah !== 'number' ||
    pos.ayah < 1 ||
    typeof pos.page !== 'number' ||
    pos.page < 1 ||
    pos.page > 604
  ) {
    return { ok: false, error: 'Invalid reading position in backup' };
  }

  if (!Array.isArray(obj.bookmarks)) {
    return { ok: false, error: 'Bookmarks must be an array' };
  }

  const sanitizedBookmarks: Bookmark[] = [];
  for (const item of obj.bookmarks) {
    if (!item || typeof item !== 'object') continue;
    const b = item as Record<string, unknown>;
    if (
      typeof b.verseKey === 'string' &&
      typeof b.surah === 'number' &&
      typeof b.ayah === 'number' &&
      typeof b.page === 'number'
    ) {
      sanitizedBookmarks.push({
        id: typeof b.id === 'string' ? b.id : `${b.verseKey}-${Date.now()}`,
        verseKey: b.verseKey,
        surah: b.surah,
        ayah: b.ayah,
        page: b.page,
        createdAt: typeof b.createdAt === 'number' ? b.createdAt : Date.now(),
        note: typeof b.note === 'string' ? b.note.slice(0, 280) : undefined,
      });
    }
  }

  const settings =
    obj.settings && typeof obj.settings === 'object'
      ? (obj.settings as Partial<AppSettings>)
      : {};

  return {
    ok: true,
    data: {
      schema: 'thaweb.backup.v1',
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      position: {
        surah: pos.surah,
        ayah: pos.ayah,
        page: pos.page,
        juz: typeof pos.juz === 'number' ? pos.juz : 1,
        updatedAt: typeof pos.updatedAt === 'number' ? pos.updatedAt : Date.now(),
      },
      bookmarks: sanitizedBookmarks,
      settings,
    },
  };
}

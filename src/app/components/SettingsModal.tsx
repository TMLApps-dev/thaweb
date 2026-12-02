import React, { useRef, useState } from 'react';
import { Check, Download, ExternalLink, FileCheck2, Smartphone, Upload, X } from 'lucide-react';
import { BrandLogo } from '../../shared/components/BrandLogo';
import { FEATURE_FLAGS } from '../../shared/config/flags';
import { getSiteRoute, SUPPORTED_LANGS, type UiLang } from '../../shared/config/urls';
import {
  getReciterDisplayName,
  RECITERS,
  TAFSIR_EDITIONS,
  TRANSLATION_EDITIONS,
} from '../../shared/data/catalogs';
import { BRAND_NAME, TRANSLATIONS } from '../../shared/i18n/translations';
import type {
  AppSettings,
  Bookmark,
  DigitStyle,
  ReadingPosition,
  ThemeMode,
} from '../../shared/types/quran';
import { buildExportBackup, parseAndValidateBackup } from '../../shared/utils/backup';
import { formatDigits, resolveDigitStyle } from '../../shared/utils/digits';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  position: ReadingPosition;
  bookmarks: Bookmark[];
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onImportBackup: (data: {
    position: ReadingPosition;
    bookmarks: Bookmark[];
    settings: Partial<AppSettings>;
  }) => void;
  onOpenFontTest: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  position,
  bookmarks,
  onUpdateSettings,
  onImportBackup,
  onOpenFontTest,
  onClose,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (!open) return null;

  const uiLang = settings.uiLang;
  const t = TRANSLATIONS[uiLang];
  const digitStyle = resolveDigitStyle(uiLang, settings.digitStyle);

  const selectedEdition = TRANSLATION_EDITIONS.find((e) => e.id === settings.translationId);
  const trLang = selectedEdition?.language || 'fr';
  const filteredTranslations = TRANSLATION_EDITIONS.filter((e) => e.language === trLang);

  const handleExport = () => {
    const backup = buildExportBackup(position, bookmarks, settings);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thaweb-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = parseAndValidateBackup(text);
    if (!res.ok) {
      setImportFeedback({ ok: false, msg: t.app.settingsModal.importError });
    } else {
      onImportBackup({
        position: res.data.position,
        bookmarks: res.data.bookmarks,
        settings: res.data.settings,
      });
      setImportFeedback({ ok: true, msg: t.app.settingsModal.importSuccess });
    }
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.app.settingsModal.title}
    >
      <div
        className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] border border-[var(--thw-border)] bg-[var(--thw-surface)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--thw-border)] px-5 py-4">
          <h2 className="text-base font-semibold text-[var(--thw-text)]">
            {t.app.settingsModal.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.app.close}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--thw-surface-alt)] text-[var(--thw-text-muted)]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-sm">
          {/* In-App PWA Install Action */}
          {!isInstalled && (isInstallable || isIOS) && (
            <div className="rounded-2xl border border-[var(--thw-border)] bg-[var(--thw-green-pale)]/60 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-[var(--thw-green)] font-semibold text-xs">
                <Smartphone size={16} />
                <span>{t.app.installApp}</span>
              </div>
              {isInstallable ? (
                <button
                  type="button"
                  onClick={() => void install()}
                  className="min-h-[40px] rounded-xl bg-[var(--thw-green)] px-4 text-xs font-semibold text-white"
                >
                  {t.app.installApp}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowIOSGuide((v) => !v)}
                  className="min-h-[40px] rounded-xl bg-[var(--thw-surface)] px-3 text-xs font-semibold text-[var(--thw-green)]"
                >
                  iOS
                </button>
              )}
            </div>
          )}

          {showIOSGuide && (
            <div className="rounded-2xl border border-[var(--thw-border)] bg-[var(--thw-surface-alt)] p-3 text-xs space-y-1">
              <p className="font-semibold text-[var(--thw-text)]">{t.app.iosInstallTitle}</p>
              <p className="text-[var(--thw-text-muted)]">{t.app.iosInstallSteps}</p>
            </div>
          )}

          {/* UI Language */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[var(--thw-text-muted)]">
              {t.app.settingsModal.uiLanguage}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {SUPPORTED_LANGS.map((code: UiLang) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onUpdateSettings({ uiLang: code })}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold transition-colors ${
                    settings.uiLang === code
                      ? 'bg-[var(--thw-green)] text-white'
                      : 'bg-[var(--thw-surface-alt)] text-[var(--thw-text)]'
                  }`}
                >
                  {code === 'fr' ? 'Français' : code === 'ar' ? 'العربية' : 'English'}
                </button>
              ))}
            </div>
          </div>

          {/* Appearance & Sizes */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-[var(--thw-text-muted)]">
              {t.app.settingsModal.appearance}
            </h3>

            <div className="grid grid-cols-4 gap-2">
              {(['auto', 'light', 'sepia', 'dark'] as ThemeMode[]).map((theme) => (
                <button
                  key={theme}
                  type="button"
                  onClick={() => onUpdateSettings({ theme })}
                  className={`min-h-[42px] rounded-xl text-xs font-semibold transition-colors ${
                    settings.theme === theme
                      ? 'bg-[var(--thw-green)] text-white'
                      : 'bg-[var(--thw-surface-alt)] text-[var(--thw-text)]'
                  }`}
                >
                  {t.app.settingsModal.themes[theme]}
                </button>
              ))}
            </div>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--thw-text-muted)]">{t.app.settingsModal.arabicSize}</span>
                <span className="font-semibold tabular-nums">
                  {formatDigits(settings.arabicFontSize, digitStyle)} px
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={42}
                value={settings.arabicFontSize}
                onChange={(e) => onUpdateSettings({ arabicFontSize: Number(e.target.value) })}
                className="w-full accent-[var(--thw-green)]"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--thw-text-muted)]">
                  {t.app.settingsModal.translationSize}
                </span>
                <span className="font-semibold tabular-nums">
                  {formatDigits(settings.translationFontSize, digitStyle)} px
                </span>
              </div>
              <input
                type="range"
                min={13}
                max={22}
                value={settings.translationFontSize}
                onChange={(e) => onUpdateSettings({ translationFontSize: Number(e.target.value) })}
                className="w-full accent-[var(--thw-green)]"
              />
            </label>

            <div className="space-y-1.5">
              <span className="block text-xs text-[var(--thw-text-muted)]">
                {t.app.settingsModal.digitStyle}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['auto', 'western', 'arabic'] as DigitStyle[]).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => onUpdateSettings({ digitStyle: style })}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold ${
                      settings.digitStyle === style
                        ? 'bg-[var(--thw-green)] text-white'
                        : 'bg-[var(--thw-surface-alt)] text-[var(--thw-text)]'
                    }`}
                  >
                    {t.app.settingsModal.digits[style]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Translation & Translator */}
          <div className="space-y-3 border-t border-[var(--thw-border)] pt-4">
            <h3 className="text-xs font-semibold text-[var(--thw-text-muted)]">
              {t.app.settingsModal.translationSection}
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="block text-[11px] text-[var(--thw-text-muted)]">
                  {t.app.settingsModal.translationLanguage}
                </span>
                <select
                  value={trLang}
                  onChange={(e) => {
                    const nextLang = e.target.value as 'fr' | 'en';
                    const first = TRANSLATION_EDITIONS.find((ed) => ed.language === nextLang);
                    if (first) onUpdateSettings({ translationId: first.id });
                  }}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--thw-border)] bg-[var(--thw-bg)] px-3 text-xs text-[var(--thw-text)]"
                >
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="block text-[11px] text-[var(--thw-text-muted)]">
                  {t.app.settingsModal.translator}
                </span>
                <select
                  value={settings.translationId}
                  onChange={(e) => onUpdateSettings({ translationId: Number(e.target.value) })}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--thw-border)] bg-[var(--thw-bg)] px-3 text-xs text-[var(--thw-text)]"
                >
                  {filteredTranslations.map((ed) => (
                    <option key={ed.id} value={ed.id}>
                      {ed.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Tafsir Preference */}
            <label className="block space-y-1">
              <span className="block text-[11px] text-[var(--thw-text-muted)]">
                {t.app.settingsModal.tafsirEdition}
              </span>
              <select
                value={settings.tafsirId ?? ''}
                onChange={(e) =>
                  onUpdateSettings({
                    tafsirId: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="min-h-[42px] w-full rounded-xl border border-[var(--thw-border)] bg-[var(--thw-bg)] px-3 text-xs text-[var(--thw-text)]"
              >
                <option value="">{t.app.settingsModal.noneSelected}</option>
                <optgroup label="العربية">
                  {TAFSIR_EDITIONS.filter((x) => x.language === 'ar').map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="English">
                  {TAFSIR_EDITIONS.filter((x) => x.language === 'en').map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>

            {/* Reciter Preference */}
            <label className="block space-y-1">
              <span className="block text-[11px] text-[var(--thw-text-muted)]">
                {t.app.settingsModal.reciter}
              </span>
              <select
                value={settings.reciterId}
                onChange={(e) => onUpdateSettings({ reciterId: Number(e.target.value) })}
                className="min-h-[42px] w-full rounded-xl border border-[var(--thw-border)] bg-[var(--thw-bg)] px-3 text-xs text-[var(--thw-text)]"
              >
                {RECITERS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {getReciterDisplayName(r, uiLang)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Gentle Khatma & Reminder */}
          <div className="space-y-3 border-t border-[var(--thw-border)] pt-4">
            <h3 className="text-xs font-semibold text-[var(--thw-text-muted)]">
              {t.app.settingsModal.khatmaPlan}
            </h3>

            <label className="flex min-h-[44px] items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm text-[var(--thw-text)]">{t.app.settingsModal.khatmaToggle}</span>
              <input
                type="checkbox"
                checked={settings.khatmaEnabled}
                onChange={(e) =>
                  onUpdateSettings({
                    khatmaEnabled: e.target.checked,
                    khatmaStartDate:
                      e.target.checked && !settings.khatmaStartDate
                        ? new Date().toISOString().slice(0, 10)
                        : settings.khatmaStartDate,
                  })
                }
                className="h-5 w-5 accent-[var(--thw-green)]"
              />
            </label>

            <label className="flex min-h-[44px] items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm text-[var(--thw-text)]">
                {t.app.settingsModal.dailyReminder}
              </span>
              <input
                type="checkbox"
                checked={settings.dailyReminderEnabled}
                onChange={(e) => onUpdateSettings({ dailyReminderEnabled: e.target.checked })}
                className="h-5 w-5 accent-[var(--thw-green)]"
              />
            </label>

            {settings.dailyReminderEnabled && (
              <label className="flex items-center justify-between gap-3">
                <span className="text-xs text-[var(--thw-text-muted)]">
                  {t.app.settingsModal.reminderTime}
                </span>
                <input
                  type="time"
                  value={settings.dailyReminderTime}
                  onChange={(e) => onUpdateSettings({ dailyReminderTime: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[var(--thw-border)] bg-[var(--thw-bg)] px-3 text-xs"
                />
              </label>
            )}
          </div>

          {/* Export / Import JSON Backup */}
          <div className="space-y-3 border-t border-[var(--thw-border)] pt-4">
            <h3 className="text-xs font-semibold text-[var(--thw-text-muted)]">
              {t.app.settingsModal.backupTitle}
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--thw-border)] bg-[var(--thw-surface-alt)] px-3 text-xs font-semibold text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]"
              >
                <Download size={15} />
                <span>{t.app.settingsModal.exportJson}</span>
              </button>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--thw-border)] bg-[var(--thw-surface-alt)] px-3 text-xs font-semibold text-[var(--thw-text)] hover:bg-[var(--thw-green-pale)]"
              >
                <Upload size={15} />
                <span>{t.app.settingsModal.importJson}</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {importFeedback && (
              <p
                className={`flex items-center gap-1.5 text-xs font-medium ${
                  importFeedback.ok ? 'text-[var(--thw-green)]' : 'text-red-600'
                }`}
              >
                {importFeedback.ok && <Check size={14} />}
                <span>{importFeedback.msg}</span>
              </p>
            )}
          </div>

          {/* About, Sources, Privacy, Support & Font Verification */}
          <div className="space-y-2 border-t border-[var(--thw-border)] pt-4 text-xs">
            <div className="flex items-center gap-3 pb-2">
              <BrandLogo size={52} alt={BRAND_NAME[uiLang]} />
              <div>
                <p className="font-display text-base font-semibold text-[var(--thw-green)]">
                  {BRAND_NAME[uiLang]}
                </p>
                <p className="text-[11px] text-[var(--thw-text-muted)]">{t.footer.tagline}</p>
              </div>
            </div>
            <a
              href={getSiteRoute(uiLang, 'sources')}
              className="flex min-h-[40px] items-center justify-between text-[var(--thw-text)] hover:text-[var(--thw-green)]"
            >
              <span>{t.app.settingsModal.aboutSources}</span>
              <ExternalLink size={14} />
            </a>
            <a
              href={getSiteRoute(uiLang, 'privacy')}
              className="flex min-h-[40px] items-center justify-between text-[var(--thw-text)] hover:text-[var(--thw-green)]"
            >
              <span>{t.app.settingsModal.privacyLink}</span>
              <ExternalLink size={14} />
            </a>
            {FEATURE_FLAGS.donations.enabled && (
              <a
                href={getSiteRoute(uiLang, 'support')}
                className="flex min-h-[40px] items-center justify-between text-[var(--thw-text)] hover:text-[var(--thw-green)]"
              >
                <span>{t.app.settingsModal.supportLink}</span>
                <ExternalLink size={14} />
              </a>
            )}
            <button
              type="button"
              onClick={onOpenFontTest}
              className="flex w-full min-h-[40px] items-center justify-between text-[var(--thw-text-muted)] hover:text-[var(--thw-green)]"
            >
              <span>{t.app.settingsModal.fontCheckLink}</span>
              <FileCheck2 size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

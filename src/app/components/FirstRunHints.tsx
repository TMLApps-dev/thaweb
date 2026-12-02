import React from 'react';
import type { UiLang } from '../../shared/config/urls';
import { TRANSLATIONS } from '../../shared/i18n/translations';

interface FirstRunHintsProps {
  visible: boolean;
  uiLang: UiLang;
  onDismiss: () => void;
}

export const FirstRunHints: React.FC<FirstRunHintsProps> = ({ visible, uiLang, onDismiss }) => {
  if (!visible) return null;
  const t = TRANSLATIONS[uiLang];

  return (
    <div
      className="fixed inset-x-0 top-12 z-30 mx-auto max-w-md px-4"
      role="status"
    >
      <div className="thw-glass-panel rounded-3xl border border-[var(--thw-border)] p-4 shadow-sm space-y-2 text-xs text-[var(--thw-text)]">
        <ul className="space-y-1.5 text-[var(--thw-text-muted)]">
          <li>1. {t.app.hints.centerTap}</li>
          <li>2. {t.app.hints.swipePage}</li>
          <li>3. {t.app.hints.longPressVerse}</li>
        </ul>
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[36px] rounded-xl bg-[var(--thw-green)] px-4 text-xs font-semibold text-white"
          >
            {t.app.hints.gotIt}
          </button>
        </div>
      </div>
    </div>
  );
};

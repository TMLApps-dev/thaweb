const ALLOWED_TAGS = new Set(['p', 'br', 'b', 'strong', 'i', 'em', 'span', 'sup', 'ul', 'ol', 'li', 'h3', 'h4']);

/**
 * Sanitizes untrusted Tafsir HTML into clean, safe markup without scripts, event handlers, or inline styles.
 * Works identically in browser DOM and pure Node/SSR environments.
 */
export function sanitizeTafsirHtml(rawHtml: string): string {
  if (!rawHtml || typeof rawHtml !== 'string') return '';

  // Remove script, style, iframe, object, embed, svg blocks entirely
  let cleaned = rawHtml
    .replace(/<(script|style|iframe|object|embed|svg|math|form|input|button)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|svg|math|form|input|button)[^>]*\/?>/gi, '');

  // Strip HTML comments
  cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, '');

  // Keep only allowlisted tags and strip all attributes except safe class="arabic-quote" or dir="rtl"
  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9]+)(?:\s[^>]*)?>/g, (full, tagName: string) => {
    const lower = tagName.toLowerCase();
    if (!ALLOWED_TAGS.has(lower)) {
      return '';
    }
    if (full.startsWith('</')) {
      return `</${lower}>`;
    }
    if (lower === 'br') {
      return '<br />';
    }
    return `<${lower}>`;
  });

  return cleaned.trim();
}

export function stripHtmlToText(rawHtml: string): string {
  return sanitizeTafsirHtml(rawHtml)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .trim();
}

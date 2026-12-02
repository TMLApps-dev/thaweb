export type UiLang = 'fr' | 'ar' | 'en';

export const SUPPORTED_LANGS: readonly UiLang[] = ['fr', 'ar', 'en'] as const;

export const DEFAULT_SITE_URL = 'https://thaweb.ai.studio';

export function getSiteUrl(): string {
  const fromVite =
    typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_SITE_URL;
  const fromNode = typeof process !== 'undefined' ? process.env?.SITE_URL : undefined;
  const raw = fromVite || fromNode || DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, '');
}

export function getAppUrl(siteUrl: string = getSiteUrl()): string {
  return `${siteUrl}/app/`;
}

export function getAppHref(lang: UiLang): string {
  return `/app/?lang=${lang}`;
}

export function getSiteRoute(lang: UiLang, subpage = ''): string {
  const clean = subpage.replace(/^\/+|\/+$/g, '');
  return clean ? `/${lang}/${clean}` : `/${lang}/`;
}

export const CONTACT_EMAIL = 'contact@thaweb.app';

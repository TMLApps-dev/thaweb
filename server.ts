import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { getAppUrl, getSiteUrl, SUPPORTED_LANGS, type UiLang } from './src/shared/config/urls';
import { BRAND_NAME, TRANSLATIONS } from './src/shared/i18n/translations';
import { renderSiteHtml } from './src/site/ssr';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

type ValidSubpage = 'sources' | 'privacy' | 'terms' | 'support' | 'contact';
const VALID_SUBPAGES = new Set<ValidSubpage>(['sources', 'privacy', 'terms', 'support', 'contact']);

// Lightweight in-memory relay cache (only for Quran.com API v4 fallback if CORS/rate-limit occurs)
const relayCache = new Map<string, { body: string; contentType: string; expiresAt: number }>();
const RELAY_TTL_MS = 15 * 60 * 1000;
const RELAY_MAX_ENTRIES = 400;

function detectLangFromHeader(header: string | undefined): UiLang {
  if (!header) return 'fr';
  const lower = header.toLowerCase();
  const parts = lower.split(',').map((p) => p.trim().slice(0, 2));
  for (const p of parts) {
    if (p === 'ar' || p === 'en' || p === 'fr') return p;
  }
  return 'fr';
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function parseRouteInfo(reqPath: string): {
  isApp: boolean;
  lang: UiLang;
  subpage: ValidSubpage | '';
} {
  if (reqPath === '/app' || reqPath.startsWith('/app/')) {
    return { isApp: true, lang: 'fr', subpage: '' };
  }
  const match = reqPath.match(/^\/(fr|ar|en)(?:\/([a-z-]+))?\/?$/);
  if (match) {
    const rawSub = (match[2] || '').replace(/\/+$/, '');
    const subpage = VALID_SUBPAGES.has(rawSub as ValidSubpage) ? (rawSub as ValidSubpage) : '';
    return {
      isApp: false,
      lang: match[1] as UiLang,
      subpage,
    };
  }
  return { isApp: false, lang: 'fr', subpage: '' };
}

function injectRouteHeadAndBody(html: string, reqPath: string, queryLang?: string): string {
  const siteUrl = getSiteUrl();
  const appUrl = getAppUrl(siteUrl);
  const { isApp, lang, subpage } = parseRouteInfo(reqPath);
  const effectiveLang: UiLang =
    isApp && (queryLang === 'fr' || queryLang === 'ar' || queryLang === 'en') ? queryLang : lang;
  const t = TRANSLATIONS[effectiveLang];
  const dir = effectiveLang === 'ar' ? 'rtl' : 'ltr';
  const siteName = BRAND_NAME[effectiveLang];

  const pageMeta =
    !isApp && subpage
      ? t.meta.subpages[subpage]
      : {
          title: isApp ? t.meta.appTitle : t.meta.title,
          description: t.meta.description,
        };

  const title = pageMeta.title;
  const description = pageMeta.description;
  const canonical = isApp ? appUrl : `${siteUrl}/${effectiveLang}/${subpage}`;
  const ogImage = `${siteUrl}/og-${effectiveLang}.png`;
  const ogImageAlt = t.meta.ogImageAlt;

  const headExtras: string[] = [];

  if (isApp) {
    headExtras.push('<meta name="robots" content="noindex, nofollow" />');
    headExtras.push('<link rel="manifest" href="/app/manifest.webmanifest" />');
  } else {
    headExtras.push(`<link rel="canonical" href="${canonical}" />`);
    for (const l of SUPPORTED_LANGS) {
      const alt = `${siteUrl}/${l}/${subpage}`;
      headExtras.push(`<link rel="alternate" hreflang="${l}" href="${alt}" />`);
    }
    headExtras.push(`<link rel="alternate" hreflang="x-default" href="${siteUrl}/fr/${subpage}" />`);

    headExtras.push(`<meta property="og:locale" content="${t.meta.ogLocale}" />`);
    for (const altLang of SUPPORTED_LANGS) {
      if (altLang !== effectiveLang) {
        headExtras.push(
          `<meta property="og:locale:alternate" content="${TRANSLATIONS[altLang].meta.ogLocale}" />`
        );
      }
    }

    headExtras.push(`<meta property="og:image" content="${ogImage}" />`);
    headExtras.push('<meta property="og:image:width" content="1200" />');
    headExtras.push('<meta property="og:image:height" content="630" />');
    headExtras.push('<meta property="og:image:type" content="image/png" />');
    headExtras.push(`<meta property="og:image:alt" content="${escapeAttr(ogImageAlt)}" />`);
    headExtras.push(`<meta name="twitter:title" content="${escapeAttr(title)}" />`);
    headExtras.push(`<meta name="twitter:description" content="${escapeAttr(description)}" />`);
    headExtras.push(`<meta name="twitter:image" content="${ogImage}" />`);
    headExtras.push(`<meta name="twitter:image:alt" content="${escapeAttr(ogImageAlt)}" />`);

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: siteName,
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Android, iOS, Web',
      inLanguage: ['fr', 'ar', 'en'],
      url: canonical,
      image: ogImage,
      description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    };
    headExtras.push(`<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`);
  }

  headExtras.push(`<meta property="og:url" content="${canonical}" />`);

  let result = html
    .replace(/<html[^>]*>/, `<html lang="${effectiveLang}" dir="${dir}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/?>/,
      `<meta name="description" content="${escapeAttr(description)}" />`
    )
    .replace(
      /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:site_name" content="${escapeAttr(siteName)}" />`
    )
    .replace(
      /<meta\s+name="apple-mobile-web-app-title"\s+content="[^"]*"\s*\/?>/,
      `<meta name="apple-mobile-web-app-title" content="${escapeAttr(siteName)}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${escapeAttr(title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/?>/,
      `<meta property="og:description" content="${escapeAttr(description)}" />`
    );

  result = result.replace('</head>', `    ${headExtras.join('\n    ')}\n  </head>`);

  if (!isApp) {
    const ssrHtml = renderSiteHtml(reqPath);
    result = result.replace('<div id="root"></div>', `<div id="root">${ssrHtml}</div>`);
  }

  return result;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  const publicDir = path.resolve(process.cwd(), 'public');
  const distDir = path.resolve(process.cwd(), 'dist');

  // Robots.txt dynamically generated from SITE_URL
  app.get('/robots.txt', (_req, res) => {
    const siteUrl = getSiteUrl();
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /fr/',
        'Allow: /ar/',
        'Allow: /en/',
        'Disallow: /app/',
        'Disallow: /api/',
        `Sitemap: ${siteUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  // Sitemap.xml dynamically generated from SITE_URL (site pages only, /app/ excluded)
  app.get('/sitemap.xml', (_req, res) => {
    const siteUrl = getSiteUrl();
    const pages = ['', 'sources', 'privacy', 'terms', 'support', 'contact'];
    const urls = pages
      .map((sub) => {
        return SUPPORTED_LANGS.map((lang) => {
          const loc = `${siteUrl}/${lang}/${sub}`;
          const alternates =
            SUPPORTED_LANGS.map(
              (altLang) =>
                `<xhtml:link rel="alternate" hreflang="${altLang}" href="${siteUrl}/${altLang}/${sub}" />`
            ).join('') +
            `<xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}/fr/${sub}" />`;
          return `<url><loc>${loc}</loc>${alternates}<changefreq>monthly</changefreq></url>`;
        }).join('');
      })
      .join('');

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`
      );
  });

  // Digital Asset Links for Google Play TWA
  app.get('/.well-known/assetlinks.json', (_req, res) => {
    res.type('application/json').sendFile(path.join(publicDir, '.well-known/assetlinks.json'));
  });

  // Service Worker scoped strictly to /app/ (never blocked by X-Robots-Tag)
  app.get('/app/sw.js', (_req, res) => {
    res.setHeader('Service-Worker-Allowed', '/app/');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.type('application/javascript').sendFile(path.join(publicDir, 'app/sw.js'));
  });

  app.get('/app/manifest.webmanifest', (_req, res) => {
    res.type('application/manifest+json').sendFile(path.join(publicDir, 'app/manifest.webmanifest'));
  });

  // Minimal CORS/cache relay for Quran.com API v4 (used only as resilient fallback)
  app.get(/^\/api\/quran\/(.*)$/, async (req, res) => {
    const subPath = req.params[0] || '';
    const queryIdx = req.originalUrl.indexOf('?');
    const query = queryIdx >= 0 ? req.originalUrl.slice(queryIdx) : '';
    const targetUrl = `https://api.quran.com/api/v4/${subPath}${query}`;

    const cached = relayCache.get(targetUrl);
    if (cached && cached.expiresAt > Date.now()) {
      res.setHeader('X-Thaweb-Cache', 'HIT');
      res.type(cached.contentType).send(cached.body);
      return;
    }

    try {
      const upstream = await fetch(targetUrl, {
        headers: { Accept: 'application/json' },
      });
      if (!upstream.ok) {
        res.status(upstream.status).json({ error: `Upstream returned ${upstream.status}` });
        return;
      }
      const body = await upstream.text();
      const contentType = upstream.headers.get('content-type') || 'application/json';
      if (relayCache.size >= RELAY_MAX_ENTRIES) {
        const firstKey = relayCache.keys().next().value;
        if (firstKey) relayCache.delete(firstKey);
      }
      relayCache.set(targetUrl, {
        body,
        contentType,
        expiresAt: Date.now() + RELAY_TTL_MS,
      });
      res.setHeader('X-Thaweb-Cache', 'MISS');
      res.setHeader('Cache-Control', 'public, max-age=900');
      res.type(contentType).send(body);
    } catch {
      res.status(502).json({ error: 'Upstream Quran API unreachable' });
    }
  });

  // Root redirect based on browser Accept-Language
  app.get('/', (req, res) => {
    const lang = detectLangFromHeader(req.headers['accept-language']);
    res.redirect(302, `/${lang}/`);
  });

  // Normalize /fr, /ar, /en, /app without trailing slash
  app.get(/^\/(fr|ar|en|app)$/, (req, res) => {
    const queryIdx = req.originalUrl.indexOf('?');
    const query = queryIdx >= 0 ? req.originalUrl.slice(queryIdx) : '';
    res.redirect(301, `${req.path}/${query}`);
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/') || path.extname(req.path)) {
        next();
        return;
      }
      try {
        const templatePath = path.resolve(process.cwd(), 'index.html');
        let html = fs.readFileSync(templatePath, 'utf8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        const queryLang = typeof req.query.lang === 'string' ? req.query.lang : undefined;
        html = injectRouteHeadAndBody(html, req.path, queryLang);
        if (req.path === '/app' || req.path.startsWith('/app/')) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    app.use(express.static(distDir, { index: false }));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/') || path.extname(req.path)) {
        next();
        return;
      }
      const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
      const queryLang = typeof req.query.lang === 'string' ? req.query.lang : undefined;
      if (req.path === '/app' || req.path.startsWith('/app/')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      res
        .status(200)
        .set({ 'Content-Type': 'text/html; charset=utf-8' })
        .end(injectRouteHeadAndBody(indexHtml, req.path, queryLang));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Thaweb server running on http://localhost:${PORT}`);
  });
}

startServer();

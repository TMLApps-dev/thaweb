import React, { Suspense, lazy, useEffect, useState } from 'react';
import { detectBrowserLang } from './shared/i18n/translations';
import { SiteRoot } from './site/SiteRoot';

const ThawebApp = lazy(() => import('./app/ThawebApp'));

function isAppRoute(pathname: string): boolean {
  return pathname === '/app' || pathname.startsWith('/app/');
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (pathname === '/') {
      const lang = detectBrowserLang();
      window.history.replaceState({}, '', `/${lang}/`);
      setPathname(`/${lang}/`);
    }
  }, [pathname]);

  if (isAppRoute(pathname)) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-[#F9F8F4] text-[#6B6F6B] text-sm">
            Thaweb…
          </div>
        }
      >
        <ThawebApp />
      </Suspense>
    );
  }

  return <SiteRoot initialPath={pathname} />;
}

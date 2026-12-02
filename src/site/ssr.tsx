import React from 'react';
import { renderToString } from 'react-dom/server';
import { SiteRoot } from './SiteRoot';

export function renderSiteHtml(reqPath: string): string {
  return renderToString(<SiteRoot initialPath={reqPath} />);
}

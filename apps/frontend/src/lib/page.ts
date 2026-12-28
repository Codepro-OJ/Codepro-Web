import { useEffect } from 'react';
import { t, useLang } from './i18n';

/** Every file in src/pages exports `meta`; the build turns it into the page's HTML head. */
export interface PageMeta {
  title: string;
  /** Stylesheets in cascade order, copied from the old page's <head>. */
  css: string[];
  bodyClass?: string;
  /** Other public paths serving the same page, e.g. 'problems/problem'. */
  aliases?: string[];
}

export function usePageTitle(title: string) {
  const lang = useLang();
  useEffect(() => { document.title = t(title); }, [title, lang]);
}

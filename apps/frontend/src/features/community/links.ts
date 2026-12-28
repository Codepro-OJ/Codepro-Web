// No imports: the security test loads this file with Node's own TypeScript support.

/** Same-origin path of a user-supplied link, or '' (javascript:, //host and other origins are rejected). */
export function communityLink(value: unknown, origin = location.origin): string {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value, origin);
    if (url.origin === origin && /^https?:$/.test(url.protocol)) {
      // The backend writes notification links without the /frontend/html prefix.
      const path = /^\/community\/.+\.html$/.test(url.pathname) ? `/frontend/html${url.pathname}` : url.pathname;
      return path + url.search + url.hash;
    }
  } catch { /* Invalid links are not rendered. */ }
  return '';
}

/** Positive integer id from API data, or 0. */
export function communityId(value: unknown): number {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : 0;
}

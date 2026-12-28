import { Redirect } from '@/components/Redirect';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Đang chuyển hướng... | CodeProOJ',
  css: ['/frontend/css/global/icons.css', '/frontend/css/pages/admin-system-redirect.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css'],
};

const TARGET = '/frontend/html/admin/system/status.html?view=database';

/** Keeps the old query string, appended to the target's own. */
export default function SystemDatabase() {
  const extra = location.search.slice(1);
  return <Redirect to={extra ? `${TARGET}${TARGET.includes('?') ? '&' : '?'}${extra}` : TARGET} />;
}

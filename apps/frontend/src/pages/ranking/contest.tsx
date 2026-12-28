import { Redirect } from '@/components/Redirect';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Đang chuyển hướng... | CodeProOJ', css: ['/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css'] };

/** The contest ranking page was removed; the gateway already sends this path to /ranking. */
export default function ContestRanking() {
  return <Redirect to="/ranking" />;
}

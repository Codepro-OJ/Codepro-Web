import { Redirect } from '@/components/Redirect';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Đang chuyển hướng... | CodeProOJ', css: ['/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css'] };

/** User ranking now lives on the profile page; the gateway sends ?user= / ?username= there too. */
export default function UserRanking() {
  const user = query('user') || query('username');
  return <Redirect to={user ? `/profile/${encodeURIComponent(user)}` : '/ranking'} />;
}

import { Redirect } from '@/components/Redirect';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Đang chuyển hướng... | CodeProOJ',
  css: ['/frontend/css/global/icons.css', '/frontend/css/pages/admin-system-redirect.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css'],
};

/** Old links to /admin/users/roles open the user's detail page. */
export default function UserRoles() {
  const user = query('user') || query('username');
  return <Redirect to={user ? `/frontend/html/admin/users/detail.html?user=${encodeURIComponent(user)}&tab=roles` : '/admin/users'} />;
}

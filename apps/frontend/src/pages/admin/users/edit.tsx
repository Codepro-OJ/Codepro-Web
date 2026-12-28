import { Redirect } from '@/components/Redirect';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Chuyển hướng Chỉnh Sửa Người Dùng | CodeProOJ',
  css: ['/frontend/css/global/icons.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css'],
};

export default function UserEdit() {
  const user = query('user') || query('username');
  return <Redirect to={user ? `/admin/users/detail?user=${encodeURIComponent(user)}` : '/admin/users'} />;
}

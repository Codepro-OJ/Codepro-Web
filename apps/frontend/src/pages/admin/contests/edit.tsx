import { Redirect } from '@/components/Redirect';
import { THEME_CSS } from '@/features/admin-content/model';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Chuyển hướng chỉnh sửa Contest | CodeProOJ', css: ['/frontend/css/global/icons.css', ...THEME_CSS] };

export default function EditRedirect() {
  const key = query('contest') || query('key');
  return <Redirect to={key ? `/admin/contests/manage?contest=${encodeURIComponent(key)}` : '/admin/contests'} />;
}

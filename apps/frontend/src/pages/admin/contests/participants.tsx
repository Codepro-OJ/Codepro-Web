import { Redirect } from '@/components/Redirect';
import { REDIRECT_CSS, forwardQuery } from '@/features/admin-content/model';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Đang chuyển hướng... | CodeProOJ', css: REDIRECT_CSS };

export default function RedirectPage() {
  return <Redirect to={forwardQuery('/frontend/html/admin/contests/manage.html?tab=participants')} />;
}

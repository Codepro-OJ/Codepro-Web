import { useState } from 'react';
import { Redirect } from '@/components/Redirect';
import { getUsername } from '@/lib/auth';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Hồ sơ người dùng | CodeProOJ',
  css: ['/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css'],
};

/** Old profile link: forwards to /profile/<user>, or to sign-in when nobody is named or signed in. */
export default function LegacyUserProfile() {
  const [user] = useState(() => query('user') || query('username') || getUsername());
  return <Redirect to={user ? `/profile/${encodeURIComponent(user)}` : '/frontend/html/auth/login.html'} />;
}

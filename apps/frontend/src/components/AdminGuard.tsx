import { useEffect, useState, type ReactNode } from 'react';
import { api } from '@/lib/api';
import { getUser, loginUrl, setSession, type User } from '@/lib/auth';

/** Shows children only after the server confirms a staff session. The API still enforces every permission. */
export function AdminGuard({ children }: { children: (user: User) => ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    api('/api/v1/auth/me').then(body => {
      if (!body?.authenticated || !body.user) throw new Error('unauthenticated');
      // A token cached for another account must not be sent with this session.
      const cachedId = getUser()?.id;
      if (cachedId !== undefined && cachedId !== body.user.id) localStorage.removeItem('token');
      setSession(body.user);
      setUser(body.user);
    }).catch(() => location.replace(loginUrl()));
  }, []);
  if (!user) return <p role="status" style={{ textAlign: 'center', padding: '4rem 1rem' }}>Đang tải...</p>;
  if (user.is_staff || user.is_superuser) return children(user);
  return (
    <main role="alert" style={{ maxWidth: 460, margin: '4rem auto', padding: '2.5rem', textAlign: 'center', background: 'var(--color-card)', border: '1px solid #ef4444', borderRadius: 16 }}>
      <h1 style={{ color: 'var(--color-text)', fontSize: '1.35rem' }}>Từ chối truy cập Quản trị</h1>
      <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.5 }}>Tài khoản <strong translate="no">@{user.username}</strong> chưa có quyền quản trị hệ thống.</p>
      <p><a href="/" className="btn btn-secondary">Về Trang chủ</a> <a href={loginUrl()} className="btn btn-primary">Đổi tài khoản Admin</a></p>
    </main>
  );
}

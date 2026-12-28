import { useEffect } from 'react';
import { csrfToken } from '@/features/auth/AuthCard';
import { clearSession } from '@/lib/auth';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Đăng xuất | CodeProOJ',
  css: ['/frontend/css/global/theme.css', '/frontend/css/global/icons.css', '/frontend/css/global/reset.css',
    '/frontend/css/global/variables.css', '/frontend/css/auth/auth.css', '/frontend/css/global/site-refresh.css'],
  bodyClass: 'auth-page',
};

/** Revokes the server session (cp_session cookie), then clears the local cache whatever the outcome. */
async function signOut() {
  try {
    await fetch('/api/v1/auth/logout', {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': await csrfToken() },
    });
  } catch (error) {
    console.warn('Logout request failed:', error);
  } finally {
    clearSession();
    location.href = '/login';
  }
}

export default function LogoutPage() {
  useEffect(() => {
    const timer = setTimeout(signOut, 500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="auth-container">
      <main className="auth-card" style={{ textAlign: 'center' }} role="status">
        <h1 className="auth-title">Đang đăng xuất...</h1>
        <p className="auth-subtitle">Cảm ơn bạn đã sử dụng CodeProOJ. Hẹn gặp lại!</p>
      </main>
    </div>
  );
}

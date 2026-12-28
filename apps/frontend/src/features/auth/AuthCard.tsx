import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';

export type Alert = { type: 'error' | 'success'; text: string } | null;

/** Path to open after signing in: only a same-origin path, never //host, \\host, an absolute URL or javascript:. */
export function safeNext(): string {
  const next = new URLSearchParams(location.search).get('next') || '';
  if (!next.startsWith('/')) return '/';
  try {
    // The parser drops tabs/newlines and treats "/\host" as "//host", so compare the resolved origin.
    const url = new URL(next, location.origin);
    return url.origin === location.origin ? url.pathname + url.search + url.hash : '/';
  } catch {
    return '/';
  }
}

/** JSON POST to the auth API. fetch is used directly because error bodies carry fields (errors, wait_seconds) api() drops. */
export async function postAuth(path: string, body: unknown, headers: Record<string, string> = {}) {
  const response = await fetch(`/api/v1/auth/${path}`, {
    method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  // A DEBUG server error may answer with an HTML traceback: never show it.
  const data = await response.json().catch(() => null);
  return { ok: response.ok && Boolean(data?.success), status: response.status, data };
}

/** CSRF token for cookie-authenticated auth actions; /me sets the cookie when it is missing. */
export async function csrfToken(): Promise<string> {
  const read = () => document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
  if (!read()) await fetch('/api/v1/auth/me', { credentials: 'include' }).catch(() => null);
  const match = read();
  return match ? decodeURIComponent(match[1]) : '';
}

export function AuthCard({ cardClass, title, subtitle, logo, alert, children, footer }: {
  cardClass: string; title: string; subtitle: ReactNode; logo?: ReactNode; alert: Alert; children: ReactNode; footer?: ReactNode;
}) {
  return (
    <div className="auth-container">
      <main className={`auth-card ${cardClass}`}>
        <div className="auth-header">
          {logo ? <div className="auth-logo-wrap">{logo}</div> : <a href="/" className="auth-logo-wrap" title="Về trang chủ" aria-label="Về trang chủ"><img src="/frontend/assets/icons/favicon.svg" width="48" height="48" alt="" /></a>}
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
        </div>
        <div className={`auth-alert${alert ? ` ${alert.type}` : ''}`} role={alert?.type === 'error' ? 'alert' : 'status'}>{alert?.text}</div>
        {children}
        {footer && <div className="auth-footer">{footer}</div>}
      </main>
    </div>
  );
}

/** Password field with a show/hide button. */
export function PasswordInput(props: InputHTMLAttributes<HTMLInputElement> & { id: string }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="auth-input-wrap">
      <input {...props} type={shown ? 'text' : 'password'} className="auth-input" />
      <button type="button" className="auth-input-icon" aria-label={shown ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={shown} onClick={() => setShown(!shown)}>
        <Icon name={shown ? 'fi-rr-eye-crossed' : 'eye'} />
      </button>
    </div>
  );
}

export function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="auth-form-group">
      <label className="auth-label" htmlFor={id}>{label}</label>
      {children}
      {error !== undefined && <span className={`auth-field-error${error ? ' active' : ''}`} id={`${id}Error`}>{error}</span>}
    </div>
  );
}

/** The gateway injected theme.css and icons.css first into these legacy pages. */
export const authCss = (page: string) => [
  '/frontend/css/global/theme.css', '/frontend/css/global/icons.css', '/frontend/css/global/reset.css',
  '/frontend/css/global/variables.css', `/frontend/css/auth/${page}.css`, '/frontend/css/global/site-refresh.css',
];

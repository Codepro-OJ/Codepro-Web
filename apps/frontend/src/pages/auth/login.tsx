import { useState, type FormEvent } from 'react';
import { AuthCard, Field, PasswordInput, authCss, postAuth, safeNext, type Alert } from '@/features/auth/AuthCard';
import { setSession } from '@/lib/auth';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Đăng nhập tài khoản | CodeProOJ', css: authCss('login'), bodyClass: 'auth-page' };

export default function LoginPage() {
  const [username, setUsername] = useState(() => query('username') || sessionStorage.getItem('registered_username') || '');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [alert, setAlert] = useState<Alert>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setAlert(null);
    const name = username.trim();
    if (!name || !password) return setAlert({ type: 'error', text: 'Vui lòng nhập đầy đủ thông tin tài khoản và mật khẩu.' });
    setBusy(true);
    try {
      const { ok, status, data } = await postAuth('login', { username: name, password, remember_me: remember });
      if (!ok) {
        const known = (status === 401 && data?.error_code === 'INVALID_CREDENTIALS') || (status === 403 && data?.error_code === 'ADMIN_IP_RESTRICTED');
        setAlert({ type: 'error', text: known && typeof data?.message === 'string' ? data.message : 'Không thể đăng nhập lúc này. Vui lòng thử lại sau.' });
        return setBusy(false);
      }
      const next = safeNext();
      if (data.requires_2fa) {
        location.href = `/two-factor?user_id=${encodeURIComponent(data.user_id)}&username=${encodeURIComponent(data.username)}&next=${encodeURIComponent(next)}`;
        return;
      }
      if (data.user) setSession(data.user, data.token || data.session_token);
      setAlert({ type: 'success', text: 'Đăng nhập thành công! Đang chuyển hướng...' });
      setTimeout(() => { location.href = next; }, 500);
    } catch {
      setAlert({ type: 'error', text: 'Không thể kết nối đến máy chủ. Vui lòng thử lại sau.' });
      setBusy(false);
    }
  };

  return (
    <AuthCard cardClass="login-card" title="Đăng nhập" subtitle="Dùng tài khoản CodeProOJ" alert={alert}
      footer={<>Chưa có tài khoản? <a href="/register" className="auth-link">Đăng ký ngay</a></>}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field id="username" label="Username / Email">
          <div className="auth-input-wrap">
            <input type="text" id="username" className="auth-input" placeholder="Tên đăng nhập hoặc email" required autoComplete="username" autoFocus
              value={username} onChange={event => setUsername(event.target.value)} />
          </div>
        </Field>
        <Field id="password" label="Mật khẩu">
          <PasswordInput id="password" placeholder="••••••••••••••" required autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} />
        </Field>
        <div className="auth-row-between login-extra-row">
          <label className="auth-checkbox-group">
            <input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} />
            <span>Ghi nhớ đăng nhập</span>
          </label>
          <a href="/forgot-password" className="auth-link" style={{ fontSize: '0.85rem' }}>Quên mật khẩu?</a>
        </div>
        <button type="submit" className="auth-btn-primary" disabled={busy}>
          <span>{busy ? 'Đang xác thực...' : 'Đăng nhập'}</span>
        </button>
      </form>
    </AuthCard>
  );
}

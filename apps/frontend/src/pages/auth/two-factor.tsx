import { useState, type FormEvent } from 'react';
import { AuthCard, Field, authCss, postAuth, safeNext, type Alert } from '@/features/auth/AuthCard';
import { setSession } from '@/lib/auth';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Xác thực hai bước (2FA) | CodeProOJ', css: authCss('2fa'), bodyClass: 'auth-page' };

const Shield = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

export default function TwoFactorPage() {
  const [userId] = useState(() => query('user_id'));
  const [username] = useState(() => query('username'));
  const [code, setCode] = useState('');
  const [alert, setAlert] = useState<Alert>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setAlert(null);
    if (!code.trim()) return setAlert({ type: 'error', text: 'Vui lòng nhập mã xác thực từ ứng dụng Authenticator.' });
    setBusy(true);
    try {
      const { ok, data } = await postAuth('2fa/verify-login', { user_id: userId, code: code.trim() });
      if (!ok) {
        setAlert({ type: 'error', text: typeof data?.message === 'string' ? data.message : 'Mã xác thực không hợp lệ.' });
        return setBusy(false);
      }
      if (data.user) setSession(data.user, data.token || data.session_token);
      setAlert({ type: 'success', text: 'Đăng nhập thành công! Đang chuyển hướng...' });
      setTimeout(() => { location.href = safeNext(); }, 800);
    } catch {
      setAlert({ type: 'error', text: 'Lỗi kết nối máy chủ.' });
      setBusy(false);
    }
  };

  return (
    <AuthCard cardClass="twofa-card" logo={<Shield />} title="Xác thực hai bước" alert={alert}
      subtitle={<>Tài khoản <strong translate="no">{username || 'bạn'}</strong> yêu cầu mã xác thực bảo vệ</>}
      footer={<>Gặp sự cố đăng nhập? <a href="/login" className="auth-link">Quay lại đăng nhập</a></>}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field id="twoFactorCode" label="Mã từ ứng dụng Authenticator">
          <div className="auth-input-wrap">
            <input type="text" id="twoFactorCode" className="auth-input" placeholder="000000" maxLength={8} pattern="[0-9A-Za-z]+" required autoFocus
              autoComplete="one-time-code" aria-describedby="twoFactorHint" value={code} onChange={event => setCode(event.target.value)}
              style={{ textAlign: 'center', fontSize: '1.4rem', letterSpacing: 4 }} />
          </div>
          <span id="twoFactorHint" className="auth-subtitle" style={{ fontSize: '0.8rem', marginTop: 4, textAlign: 'center' }}>Mã 6 chữ số hoặc mã khôi phục 8 ký tự</span>
        </Field>
        <button type="submit" className="auth-btn-primary" disabled={busy}>
          <span>{busy ? 'Đang xác nhận...' : 'XÁC NHẬN'}</span>
        </button>
      </form>
    </AuthCard>
  );
}

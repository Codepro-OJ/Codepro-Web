import { useState, type FormEvent } from 'react';
import { AuthCard, Field, authCss, postAuth, type Alert } from '@/features/auth/AuthCard';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Quên mật khẩu | CodeProOJ', css: authCss('password'), bodyClass: 'auth-page' };

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('');
  const [alert, setAlert] = useState<Alert>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setAlert(null);
    const value = identifier.trim();
    if (!value) return setAlert({ type: 'error', text: 'Vui lòng nhập tên đăng nhập hoặc email.' });
    setBusy(true);
    try {
      // The API reads "username" (or "email") and matches either one; it never says whether the account exists.
      const { data } = await postAuth('forgot-password', { username: value });
      setAlert({ type: 'success', text: typeof data?.message === 'string' ? data.message : 'Nếu tài khoản khớp với hệ thống, chúng tôi đã gửi email hướng dẫn.' });
      setSent(true);
    } catch {
      setAlert({ type: 'error', text: 'Lỗi kết nối máy chủ.' });
    }
    setBusy(false);
  };

  return (
    <AuthCard cardClass="password-card" title="Khôi phục mật khẩu" subtitle="Nhập email hoặc tên đăng nhập của bạn để nhận liên kết khôi phục" alert={alert}
      footer={<>Đã nhớ mật khẩu? <a href="/login" className="auth-link">Quay lại đăng nhập</a></>}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field id="identifier" label="Username / Email">
          <div className="auth-input-wrap">
            <input type="text" id="identifier" className="auth-input" placeholder="Nhập tên đăng nhập hoặc email" required autoFocus autoComplete="username"
              value={identifier} onChange={event => setIdentifier(event.target.value)} />
          </div>
        </Field>
        <button type="submit" className="auth-btn-primary" disabled={busy}>
          <span>{busy ? 'Đang gửi yêu cầu...' : sent ? 'Gửi lại yêu cầu' : 'GỬI HƯỚNG DẪN'}</span>
        </button>
      </form>
    </AuthCard>
  );
}

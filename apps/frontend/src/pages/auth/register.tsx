import { useState, type FormEvent } from 'react';
import { AuthCard, Field, PasswordInput, authCss, postAuth, type Alert } from '@/features/auth/AuthCard';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Tạo tài khoản mới | CodeProOJ', css: authCss('register'), bodyClass: 'auth-page' };

type Errors = Partial<Record<'username' | 'email' | 'password' | 'passwordConfirm', string>>;

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', passwordConfirm: '' });
  const [terms, setTerms] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [alert, setAlert] = useState<Alert>(null);
  const [busy, setBusy] = useState(false);
  const set = (field: keyof typeof form) => (event: { target: { value: string } }) => setForm({ ...form, [field]: event.target.value });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setAlert(null);
    const username = form.username.trim();
    const email = form.email.trim();
    const local: Errors = {};
    if (username.length < 3) local.username = 'Tên đăng nhập phải có từ 3 ký tự trở lên.';
    if (!email.includes('@')) local.email = 'Vui lòng nhập địa chỉ email hợp lệ.';
    if (form.password.length < 8) local.password = 'Mật khẩu phải chứa ít nhất 8 ký tự.';
    if (form.password !== form.passwordConfirm) local.passwordConfirm = 'Mật khẩu xác nhận không khớp.';
    setErrors(local);
    if (!terms) setAlert({ type: 'error', text: 'Bạn cần đồng ý với điều khoản sử dụng để tiếp tục.' });
    if (Object.keys(local).length || !terms) return;

    setBusy(true);
    try {
      const { ok, data } = await postAuth('register', {
        username, email, password: form.password, password_confirm: form.passwordConfirm, terms_agreed: terms,
      });
      if (!ok) {
        const server = data?.errors && typeof data.errors === 'object' ? data.errors : {};
        setErrors({ username: server.username, email: server.email, password: server.password });
        setAlert({ type: 'error', text: typeof data?.message === 'string' ? data.message : 'Đăng ký không thành công.' });
        return setBusy(false);
      }
      sessionStorage.setItem('pending_verification_email', email);
      sessionStorage.setItem('registered_username', username);
      setAlert({ type: 'success', text: 'Mã xác thực đã được gửi! Đang chuyển hướng...' });
      setTimeout(() => { location.href = `/verify-email?email=${encodeURIComponent(email)}`; }, 800);
    } catch {
      setAlert({ type: 'error', text: 'Lỗi kết nối máy chủ. Vui lòng thử lại sau.' });
      setBusy(false);
    }
  };

  return (
    <AuthCard cardClass="register-card" title="Tạo tài khoản" subtitle="Tài khoản dùng để nộp bài và thi trên CodeProOJ" alert={alert}
      footer={<>Đã có tài khoản? <a href="/login" className="auth-link">Đăng nhập</a></>}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field id="username" label="Username" error={errors.username || ''}>
          <div className="auth-input-wrap">
            <input type="text" id="username" className="auth-input" placeholder="Ví dụ: coder_2026" required autoComplete="username" autoFocus
              aria-invalid={Boolean(errors.username)} aria-describedby="usernameError" value={form.username} onChange={set('username')} />
          </div>
        </Field>
        <Field id="email" label="Email" error={errors.email || ''}>
          <div className="auth-input-wrap">
            <input type="email" id="email" className="auth-input" placeholder="tenban@example.com" required autoComplete="email"
              aria-invalid={Boolean(errors.email)} aria-describedby="emailError" value={form.email} onChange={set('email')} />
          </div>
        </Field>
        <Field id="password" label="Mật khẩu" error={errors.password || ''}>
          <PasswordInput id="password" placeholder="••••••••••••••" required autoComplete="new-password"
            aria-invalid={Boolean(errors.password)} aria-describedby="passwordError" value={form.password} onChange={set('password')} />
        </Field>
        <Field id="passwordConfirm" label="Xác nhận mật khẩu" error={errors.passwordConfirm || ''}>
          <PasswordInput id="passwordConfirm" placeholder="••••••••••••••" required autoComplete="new-password"
            aria-invalid={Boolean(errors.passwordConfirm)} aria-describedby="passwordConfirmError" value={form.passwordConfirm} onChange={set('passwordConfirm')} />
        </Field>
        <label className="auth-checkbox-group">
          <input type="checkbox" checked={terms} required onChange={event => setTerms(event.target.checked)} />
          <span>Tôi đồng ý với <a href="/frontend/html/help/rules.html" target="_blank" rel="noopener" className="auth-link">Điều khoản</a> và Chính sách của hệ thống</span>
        </label>
        <button type="submit" className="auth-btn-primary" disabled={busy}>
          <span>{busy ? 'Đang gửi mã xác thực...' : 'Đăng ký'}</span>
        </button>
      </form>
    </AuthCard>
  );
}

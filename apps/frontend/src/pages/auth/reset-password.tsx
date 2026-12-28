import { useEffect, useState, type FormEvent } from 'react';
import { AuthCard, Field, PasswordInput, authCss, postAuth, type Alert } from '@/features/auth/AuthCard';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Đặt lại mật khẩu | CodeProOJ', css: authCss('password'), bodyClass: 'auth-page' };

export default function ResetPasswordPage() {
  const [token] = useState(() => query('token'));
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [alert, setAlert] = useState<Alert>(() => token ? null : { type: 'error', text: 'Liên kết không hợp lệ hoặc thiếu mã xác thực.' });
  const [invalid, setInvalid] = useState(!token);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch(`/api/v1/auth/reset-password/validate?token=${encodeURIComponent(token)}`, { headers: { Accept: 'application/json' } })
      .then(async response => {
        const data = await response.json().catch(() => null);
        if (response.ok && data?.valid) return;
        setInvalid(true);
        setAlert({ type: 'error', text: typeof data?.message === 'string' ? data.message : 'Liên kết đặt lại mật khẩu đã hết hạn hoặc không hợp lệ.' });
      })
      // A network glitch here is not proof the link is bad; the submit call checks the token again.
      .catch(() => {});
  }, [token]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setAlert(null);
    if (password.length < 8) return setAlert({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 8 ký tự.' });
    if (password !== confirm) return setAlert({ type: 'error', text: 'Mật khẩu xác nhận không khớp.' });
    setBusy(true);
    try {
      const { ok, data } = await postAuth('reset-password', { token, password, password_confirm: confirm });
      if (!ok) {
        setAlert({ type: 'error', text: typeof data?.message === 'string' ? data.message : 'Không thể đặt lại mật khẩu.' });
        return setBusy(false);
      }
      setAlert({ type: 'success', text: 'Mật khẩu đã được cập nhật thành công! Đang chuyển đến trang đăng nhập...' });
      setTimeout(() => { location.href = '/login'; }, 1200);
    } catch {
      setAlert({ type: 'error', text: 'Lỗi kết nối máy chủ.' });
      setBusy(false);
    }
  };

  return (
    <AuthCard cardClass="password-card" title="Đặt lại mật khẩu mới" subtitle="Vui lòng nhập mật khẩu mới bảo mật cho tài khoản của bạn" alert={alert}
      footer={<a href="/login" className="auth-link">Quay lại đăng nhập</a>}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field id="password" label="Mật khẩu mới">
          <PasswordInput id="password" placeholder="Tối thiểu 8 ký tự" required autoComplete="new-password" autoFocus value={password} onChange={event => setPassword(event.target.value)} />
        </Field>
        <Field id="passwordConfirm" label="Xác nhận mật khẩu mới">
          <PasswordInput id="passwordConfirm" placeholder="Nhập lại mật khẩu mới" required autoComplete="new-password" value={confirm} onChange={event => setConfirm(event.target.value)} />
        </Field>
        <div className="password-guidelines">
          <strong>Lưu ý bảo mật:</strong>
          <ul>
            <li>Mật khẩu dài từ 8 đến 128 ký tự.</li>
            <li>Nên bao gồm cả chữ hoa, chữ thường và chữ số.</li>
          </ul>
        </div>
        <button type="submit" className="auth-btn-primary" disabled={busy || invalid}>
          <span>{busy ? 'Đang cập nhật mật khẩu...' : 'LƯU MẬT KHẨU MỚI'}</span>
        </button>
      </form>
    </AuthCard>
  );
}

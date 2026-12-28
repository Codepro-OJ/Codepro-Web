import { useState, type FormEvent } from 'react';
import { AuthCard, Field, PasswordInput, authCss, csrfToken, postAuth, type Alert } from '@/features/auth/AuthCard';
import { authHeaders } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Đổi mật khẩu | CodeProOJ', css: authCss('password'), bodyClass: 'auth-page' };

const EMPTY = { current: '', next: '', confirm: '' };

export default function ChangePasswordPage() {
  const [form, setForm] = useState(EMPTY);
  const [alert, setAlert] = useState<Alert>(null);
  const [busy, setBusy] = useState(false);
  const set = (field: keyof typeof EMPTY) => (event: { target: { value: string } }) => setForm({ ...form, [field]: event.target.value });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setAlert(null);
    if (!form.current || !form.next) return setAlert({ type: 'error', text: 'Vui lòng điền đầy đủ các trường mật khẩu.' });
    if (form.next.length < 8) return setAlert({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 8 ký tự.' });
    if (form.next !== form.confirm) return setAlert({ type: 'error', text: 'Mật khẩu xác nhận không trùng khớp.' });
    setBusy(true);
    try {
      const { ok, data } = await postAuth('change-password',
        { current_password: form.current, new_password: form.next, new_password_confirm: form.confirm },
        { ...authHeaders(), 'X-CSRFToken': await csrfToken() });
      if (!ok) {
        setAlert({ type: 'error', text: typeof data?.message === 'string' ? data.message : 'Đổi mật khẩu thất bại.' });
      } else {
        setAlert({ type: 'success', text: 'Đổi mật khẩu thành công!' });
        setForm(EMPTY);
      }
    } catch {
      setAlert({ type: 'error', text: 'Lỗi kết nối máy chủ.' });
    }
    setBusy(false);
  };

  return (
    <AuthCard cardClass="password-card" title="Đổi mật khẩu" subtitle="Cập nhật mật khẩu để bảo vệ an toàn cho tài khoản" alert={alert}
      footer={<a href="/settings" className="auth-link">Quay lại Cài đặt</a>}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field id="currentPassword" label="Mật khẩu hiện tại">
          <PasswordInput id="currentPassword" placeholder="••••••••••••••" required autoFocus autoComplete="current-password" value={form.current} onChange={set('current')} />
        </Field>
        <Field id="newPassword" label="Mật khẩu mới">
          <PasswordInput id="newPassword" placeholder="Tối thiểu 8 ký tự" required autoComplete="new-password" value={form.next} onChange={set('next')} />
        </Field>
        <Field id="newPasswordConfirm" label="Xác nhận mật khẩu mới">
          <PasswordInput id="newPasswordConfirm" placeholder="Nhập lại mật khẩu mới" required autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />
        </Field>
        <button type="submit" className="auth-btn-primary" disabled={busy}>
          <span>{busy ? 'Đang cập nhật...' : 'CẬP NHẬT MẬT KHẨU'}</span>
        </button>
      </form>
    </AuthCard>
  );
}

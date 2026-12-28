import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import { AuthCard, authCss, postAuth, safeNext, type Alert } from '@/features/auth/AuthCard';
import { setSession } from '@/lib/auth';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Xác thực Email | CodeProOJ', css: authCss('verify'), bodyClass: 'auth-page' };

const Mail = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

const EMPTY = ['', '', '', '', '', ''];

export default function VerifyEmailPage() {
  const [email] = useState(() => query('email') || sessionStorage.getItem('pending_verification_email') || '');
  const [digits, setDigits] = useState(EMPTY);
  const [alert, setAlert] = useState<Alert>(null);
  const [busy, setBusy] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [resending, setResending] = useState(false);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  // One interval per countdown run; it ends when the count reaches zero.
  const running = countdown > 0;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setCountdown(value => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const focus = (index: number) => boxes.current[index]?.focus();
  const setDigit = (index: number, value: string) => setDigits(previous => previous.map((digit, i) => (i === index ? value : digit)));

  const onInput = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    setDigit(index, digit);
    if (digit && index < 5) focus(index + 1);
  };

  const onKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      if (!digits[index] && index > 0) {
        setDigit(index - 1, '');
        focus(index - 1);
      } else setDigit(index, '');
    } else if (event.key === 'ArrowLeft' && index > 0) focus(index - 1);
    else if (event.key === 'ArrowRight' && index < 5) focus(index + 1);
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    setDigits(previous => previous.map((digit, i) => pasted[i] ?? digit));
    focus(Math.min(pasted.length, 5));
  };

  const resend = async () => {
    if (!email) return setAlert({ type: 'error', text: 'Không tìm thấy địa chỉ email. Vui lòng quay lại trang đăng ký.' });
    setAlert(null);
    setResending(true);
    try {
      const { ok, data } = await postAuth('resend-verification', { email });
      if (!ok) {
        setAlert({ type: 'error', text: typeof data?.message === 'string' ? data.message : 'Chưa thể gửi lại mã.' });
        setCountdown(Number(data?.wait_seconds) || 15);
      } else {
        setAlert({ type: 'success', text: 'Đã gửi lại mã xác nhận mới đến email của bạn!' });
        setCountdown(Number(data?.wait_seconds) || 60);
        setDigits(EMPTY);
        focus(0);
      }
    } catch {
      setAlert({ type: 'error', text: 'Lỗi kết nối khi gửi lại mã.' });
      setCountdown(15);
    }
    setResending(false);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setAlert(null);
    const otp = digits.join('');
    if (otp.length < 6) return setAlert({ type: 'error', text: 'Vui lòng nhập đủ 6 chữ số mã OTP.' });
    if (!email) return setAlert({ type: 'error', text: 'Không tìm thấy thông tin email. Vui lòng đăng ký lại.' });
    setBusy(true);
    try {
      const { ok, data } = await postAuth('verify-email', { email, otp });
      if (!ok) {
        setAlert({ type: 'error', text: typeof data?.message === 'string' ? data.message : 'Mã OTP không hợp lệ.' });
        return setBusy(false);
      }
      sessionStorage.removeItem('pending_verification_email');
      // The server opened a cookie session; cache the profile so the navbar shows it.
      if (data.user) setSession(data.user, data.token);
      setAlert({ type: 'success', text: 'Kích hoạt tài khoản thành công! Đang chuyển hướng...' });
      setTimeout(() => { location.href = safeNext(); }, 1000);
    } catch {
      setAlert({ type: 'error', text: 'Lỗi kết nối máy chủ. Vui lòng thử lại sau.' });
      setBusy(false);
    }
  };

  return (
    <AuthCard cardClass="verify-card" logo={<Mail />} title="Xác thực Email" alert={alert}
      subtitle={<>Mã xác thực OTP gồm 6 chữ số đã được gửi đến
        <span translate="no" style={{ display: 'block', fontWeight: 600, color: 'var(--color-primary)', margin: '6px 0 0 0' }}>{email || 'email của bạn'}</span></>}
      footer={<span style={{ display: 'block', marginTop: '2rem' }}>Sai địa chỉ email? <a href="/register" className="auth-link">Đăng ký lại</a> hoặc <a href="/login" className="auth-link">Đăng nhập</a></span>}>
      <form className="auth-form" onSubmit={submit} noValidate>
        <div className="otp-inputs-wrapper" role="group" aria-label="Mã OTP 6 chữ số">
          {digits.map((digit, index) => (
            <input key={index} ref={element => { boxes.current[index] = element; }} type="text" className={`otp-box${digit ? ' filled' : ''}`}
              maxLength={1} pattern="[0-9]" inputMode="numeric" required autoFocus={index === 0} autoComplete={index === 0 ? 'one-time-code' : 'off'}
              aria-label={`Chữ số thứ ${index + 1}`} value={digit}
              onChange={event => onInput(index, event.target.value)} onKeyDown={event => onKeyDown(index, event)} onPaste={onPaste} />
          ))}
        </div>
        <button type="submit" className="auth-btn-primary" disabled={busy}>
          <span>{busy ? 'Đang xác thực...' : 'KÍCH HOẠT TÀI KHOẢN'}</span>
        </button>
      </form>
      <div className="resend-timer-box">
        Không nhận được mã?{' '}
        <button type="button" className="btn-resend-otp" disabled={countdown > 0 || resending} onClick={resend}>
          Gửi lại mã {countdown > 0 && <span>{`(${countdown}s)`}</span>}
        </button>
      </div>
    </AuthCard>
  );
}

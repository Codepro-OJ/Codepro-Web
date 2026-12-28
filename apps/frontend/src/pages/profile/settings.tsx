import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { ProfileLayout } from '@/features/profile/ProfileLayout';
import { profileCss, type Overview } from '@/features/profile/model';
import { api, useApi } from '@/lib/api';
import { loginUrl } from '@/lib/auth';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Cài đặt tài khoản & Hồ sơ | CodeProOJ', css: profileCss({ css: 'profile-settings' }) };

interface Settings {
  account: { username: string; email: string };
  preferences: { default_code_language?: string; theme?: string; editor_theme?: string; tab_size?: number };
  privacy: { privacy_profile?: string; privacy_submissions?: string };
  notifications: { email_notifications: boolean; contest_notifications: boolean; system_notifications: boolean };
}

type Section = 'profile' | 'account' | 'preferences' | 'privacy' | 'notifications';
const SECTIONS: { id: Section; label: ReactNode }[] = [
  { id: 'profile', label: <><Icon name="user" /> Thông tin cá nhân</> },
  { id: 'account', label: 'Tài khoản & Mật khẩu' },
  { id: 'preferences', label: <><Icon name="settings" /> Tùy chọn giao diện & Code</> },
  { id: 'privacy', label: <><Icon name="shield" /> Quyền riêng tư</> },
  { id: 'notifications', label: <><Icon name="bell" /> Thông báo</> },
];

/** Runs one save at a time; success shows the toast, failure an alert as on the legacy page. */
function useSave(onToast: (text: string) => void) {
  const [busy, setBusy] = useState(false);
  const save = async (request: () => Promise<unknown>, success: string, failure: string) => {
    if (busy) return false;
    setBusy(true);
    try {
      await request();
      onToast(success);
      return true;
    } catch (error) {
      alert(t((error as Error).message || failure));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, save };
}

function Text({ id, label, ...props }: { id: string; label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="settings-form-group">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="text" className="settings-input" {...props} />
    </div>
  );
}

function Choice({ id, label, value, onChange, options }: { id: string; label: string; value: string; onChange: (value: string) => void; options: [string, string][] }) {
  return (
    <div className="settings-form-group">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="settings-select" value={value} onChange={event => onChange(event.target.value)}>
        {options.map(([option, text]) => <option key={option} value={option}>{text}</option>)}
      </select>
    </div>
  );
}

function SettingsPanel({ data, username, settings }: { data: Overview; username: string; settings: Settings }) {
  const [section, setSection] = useState<Section>('profile');
  const [toast, setToast] = useState('');
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);
  const { busy, save } = useSave(setToast);
  const base = `/api/v1/users/${encodeURIComponent(username)}`;
  const patchSettings = (body: unknown) => () => api(`${base}/settings`, { method: 'PATCH', body });

  const p = data.profile;
  const [profile, setProfile] = useState({
    display_name: p.display_name || '', avatar: p.avatar || '', bio: p.bio || '', country: p.country || '',
    school: p.school || '', organization: p.organization || '', github: p.github || '', website: p.website || '',
  });
  const [account, setAccount] = useState({ email: settings.account.email || '', password: '', current_password: '' });
  const pref = settings.preferences;
  const [preferences, setPreferences] = useState({
    default_code_language: pref.default_code_language || 'CPP17', theme: pref.theme || 'dark',
    editor_theme: pref.editor_theme || 'vs-dark', tab_size: String(pref.tab_size || 2),
  });
  const [privacy, setPrivacy] = useState({
    privacy_profile: settings.privacy.privacy_profile || 'public', privacy_submissions: settings.privacy.privacy_submissions || 'public',
  });
  const [notifications, setNotifications] = useState({ ...settings.notifications });
  const field = (key: keyof typeof profile) => ({ value: profile[key], onChange: (event: { target: { value: string } }) => setProfile({ ...profile, [key]: event.target.value }) });

  const saveProfile = async () => {
    const body = Object.fromEntries(Object.entries(profile).map(([key, value]) => [key, value.trim()]));
    if (await save(() => api(`${base}/profile`, { method: 'PATCH', body }), '✓ Đã lưu thông tin hồ sơ thành công!', 'Lỗi lưu thông tin')) {
      setTimeout(() => location.reload(), 1000);
    }
  };
  const saveAccount = async () => {
    const ok = await save(patchSettings({ account: { ...account, email: account.email.trim() } }), '✓ Đã cập nhật tài khoản thành công!', 'Lỗi lưu tài khoản');
    // Passwords never stay in the form once the server has them.
    if (ok) setAccount({ ...account, password: '', current_password: '' });
  };

  const button = (label: string, onClick: () => void) => <button type="button" className="settings-btn" disabled={busy} onClick={onClick}>{busy ? 'Đang lưu...' : label}</button>;

  return (
    <div className="settings-grid">
      <aside className="settings-nav" aria-label="Mục cài đặt">
        {SECTIONS.map(item => (
          <button key={item.id} type="button" className={`settings-nav-item${section === item.id ? ' active' : ''}`} aria-pressed={section === item.id} onClick={() => setSection(item.id)}>{item.label}</button>
        ))}
      </aside>
      <div className="profile-card">
        {section === 'profile' && (
          <div>
            <h3 className="settings-section-title"><Icon name="user" /> Thông tin cá nhân (Profile Details)</h3>
            <Text id="setDisplayName" label="Tên hiển thị (Display Name)" placeholder="Họ và tên hoặc Biệt danh" autoComplete="name" {...field('display_name')} />
            <Text id="setAvatar" label="Link ảnh đại diện (Avatar URL)" placeholder="https://..." type="url" autoComplete="photo" {...field('avatar')} />
            <div className="settings-form-group">
              <label htmlFor="setBio">Tiểu sử (Bio)</label>
              <textarea id="setBio" className="settings-textarea" rows={3} placeholder="Giới thiệu bản thân, sở thích thuật toán..." {...field('bio')} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <Text id="setCountry" label="Quốc gia" placeholder="Vietnam" autoComplete="country-name" {...field('country')} />
              <Text id="setSchool" label="Trường học" placeholder="Đại học / THPT..." {...field('school')} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <Text id="setOrg" label="Tổ chức / Đơn vị" placeholder="CodeProOJ / CLB..." autoComplete="organization" {...field('organization')} />
              <Text id="setGithub" label="GitHub Username" placeholder="username" {...field('github')} />
            </div>
            <Text id="setWebsite" label="Website cá nhân" placeholder="https://mywebsite.com" type="url" autoComplete="url" {...field('website')} />
            {button('Lưu thông tin cá nhân', saveProfile)}
          </div>
        )}
        {section === 'account' && (
          <div>
            <h3 className="settings-section-title">Tài khoản & Bảo mật (Account)</h3>
            <Text id="setAccUsername" label="Tên người dùng (Username)" value={settings.account.username || username} disabled style={{ opacity: 0.6 }} readOnly />
            <Text id="setAccEmail" label="Địa chỉ Email" type="email" placeholder="email@domain.com" autoComplete="email"
              value={account.email} onChange={event => setAccount({ ...account, email: event.target.value })} />
            <Text id="setAccPassword" label="Mật khẩu mới (để trống nếu không đổi)" type="password" placeholder="••••••••" autoComplete="new-password"
              value={account.password} onChange={event => setAccount({ ...account, password: event.target.value })} />
            <Text id="setAccCurrentPassword" label="Mật khẩu hiện tại (cần nhập khi đổi mật khẩu)" type="password" autoComplete="current-password"
              value={account.current_password} onChange={event => setAccount({ ...account, current_password: event.target.value })} />
            {button('Cập nhật tài khoản', saveAccount)}
            <div className="settings-form-group" style={{ marginTop: '1rem' }}>
              <a href="/my/appeals">Xem quyết định chống gian lận và gửi khiếu nại →</a>
            </div>
          </div>
        )}
        {section === 'preferences' && (
          <div>
            <h3 className="settings-section-title"><Icon name="settings" /> Tùy chọn trình soạn thảo & Giao diện</h3>
            <Choice id="setDefaultLang" label="Ngôn ngữ lập trình mặc định khi nộp bài" value={preferences.default_code_language} onChange={value => setPreferences({ ...preferences, default_code_language: value })}
              options={[['CPP17', 'C++17'], ['PYTHON3', 'Python 3'], ['JAVA21', 'Java 21'], ['C11', 'C11'], ['PAS', 'Pascal']]} />
            <Choice id="setTheme" label="Chủ đề giao diện (Theme)" value={preferences.theme} onChange={value => setPreferences({ ...preferences, theme: value })}
              options={[['dark', 'Tối (Dark Theme - Mặc định)'], ['light', 'Sáng (Light Theme)']]} />
            <Choice id="setEditorTheme" label="Giao diện Code Editor" value={preferences.editor_theme} onChange={value => setPreferences({ ...preferences, editor_theme: value })}
              options={[['vs-dark', 'VS Dark'], ['monokai', 'Monokai'], ['github-dark', 'GitHub Dark']]} />
            <Choice id="setTabSize" label="Kích thước thụt dòng (Tab Size)" value={preferences.tab_size} onChange={value => setPreferences({ ...preferences, tab_size: value })}
              options={[['2', '2 spaces'], ['4', '4 spaces']]} />
            {button('Lưu tùy chọn', () => save(patchSettings({ preferences: { ...preferences, tab_size: parseInt(preferences.tab_size, 10) } }), '✓ Đã lưu tùy chọn giao diện & code!', 'Lỗi lưu tùy chọn'))}
          </div>
        )}
        {section === 'privacy' && (
          <div>
            <h3 className="settings-section-title"><Icon name="shield" /> Quyền riêng tư (Privacy)</h3>
            <Choice id="setPrivProfile" label="Hiển thị hồ sơ công khai" value={privacy.privacy_profile} onChange={value => setPrivacy({ ...privacy, privacy_profile: value })}
              options={[['public', 'Công khai (Mọi người đều xem được)'], ['friends', 'Chỉ bạn bè / Cùng trường'], ['private', 'Riêng tư']]} />
            <Choice id="setPrivSubs" label="Hiển thị mã nguồn bài nộp" value={privacy.privacy_submissions} onChange={value => setPrivacy({ ...privacy, privacy_submissions: value })}
              options={[['public', 'Công khai sau khi kỳ thi kết thúc'], ['private', 'Chỉ mình tôi']]} />
            {button('Lưu cài đặt quyền riêng tư', () => save(patchSettings({ privacy }), '✓ Đã lưu quyền riêng tư!', 'Lỗi lưu quyền riêng tư'))}
          </div>
        )}
        {section === 'notifications' && (
          <div>
            <h3 className="settings-section-title"><Icon name="bell" /> Cài đặt thông báo (Notifications)</h3>
            {([['email_notifications', 'Nhận thông báo qua Email'], ['contest_notifications', 'Nhắc nhở trước khi kỳ thi bắt đầu 1 giờ'],
              ['system_notifications', 'Nhận thông báo hệ thống và cập nhật tính năng']] as const).map(([key, label]) => (
              <div key={key} className="settings-form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={Boolean(notifications[key])} onChange={event => setNotifications({ ...notifications, [key]: event.target.checked })} /> {label}
                </label>
              </div>
            ))}
            {button('Lưu cài đặt thông báo', () => save(patchSettings({ notifications }), '✓ Đã lưu cài đặt thông báo!', 'Lỗi lưu thông báo'))}
          </div>
        )}
      </div>
      <div className="toast" role="status" style={{ display: toast ? 'block' : 'none' }}>{toast}</div>
    </div>
  );
}

function SettingsBody({ data, username }: { data: Overview; username: string }) {
  const settings = useApi<{ settings: Settings }>(`/api/v1/users/${encodeURIComponent(username)}/settings`);
  if (settings.error) {
    return (
      <div className="profile-card" style={{ textAlign: 'center', padding: '3rem' }} role="alert">
        <h2 style={{ color: 'var(--color-danger)', marginBottom: '0.5rem' }}><Icon name="lock" /> Từ chối truy cập</h2>
        <p style={{ color: 'var(--color-text-muted)' }}>Bạn chỉ có quyền xem và chỉnh sửa cài đặt của chính tài khoản của bạn.</p>
        <a href={loginUrl()} className="btn-profile-act primary" style={{ display: 'inline-block', marginTop: '1rem' }}>Đăng nhập lại</a>
      </div>
    );
  }
  if (!settings.data) return <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem' }} role="status">Đang tải cài đặt...</div>;
  return <SettingsPanel data={data} username={username} settings={settings.data.settings} />;
}

export default function ProfileSettingsPage() {
  return (
    <ProfileLayout tab="settings" title={() => meta.title} loadingText="Đang tải cài đặt...">
      {(data, username) => <SettingsBody data={data} username={username} />}
    </ProfileLayout>
  );
}

import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { Redirect } from '@/components/Redirect';
import { effectiveRole, updateUser, verdictClass, type AdminUser, type Role } from '@/features/admin-system/model';
import type { Submission } from '@/features/problem/model';
import { useApi } from '@/lib/api';
import { formatTime, query } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Chi Tiết Người Dùng | CodeProOJ Admin',
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/admin/dashboard.css',
    '/frontend/css/pages/admin-system-user-detail.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

interface Detail extends AdminUser { recent_submissions: Submission[] }

const BADGES: Record<Role, [string, string]> = {
  admin: ['SUPER ADMIN', 'bv-WA'], teacher: ['TEACHER', 'bv-other'], setter: ['SETTER', 'bv-other'], user: ['USER', 'bv-AC'],
};
const INPUT = { width: '100%', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '0.65rem 0.9rem', color: 'var(--color-text)' } as const;
const LABEL = { display: 'block', fontSize: '0.8rem', color: 'var(--color-text-secondary)', fontWeight: 700, marginBottom: '0.4rem' } as const;

function RoleCard({ user, onSaved }: { user: Detail; onSaved: () => void }) {
  const [role, setRole] = useState<Role>(effectiveRole(user));
  const [active, setActive] = useState(user.is_active !== false);
  const [saving, setSaving] = useState(false);
  useEffect(() => { setRole(effectiveRole(user)); setActive(user.is_active !== false); }, [user]);

  async function save() {
    setSaving(true);
    try {
      const result = await updateUser(user.username, { role, is_active: active });
      alert(result.data.message || t('Đã cập nhật vai trò'));
      onSaved();
    } catch (error) {
      alert(`${t('Lỗi')}: ${(error as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="panel-box">
      <div className="panel-hdr"><h3><Icon name="shield" /> Phân Quyền &amp; Trạng Thái Tài Khoản</h3></div>
      <div className="panel-bdy">
        <div className="form-group" style={{ marginBottom: '1.25rem' }}>
          <label htmlFor="selRole" className="form-label" style={LABEL}>Vai trò trong hệ thống</label>
          <select id="selRole" className="form-control" style={INPUT} value={role} onChange={event => setRole(event.target.value as Role)}>
            <option value="user">Người dùng thông thường (User)</option>
            <option value="teacher">Giáo viên (Teacher)</option>
            <option value="setter">Người ra đề / Tác giả (Problem Setter)</option>
            <option value="admin">Quản trị viên toàn quyền (Super Admin)</option>
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
            <input type="checkbox" checked={active} onChange={event => setActive(event.target.checked)} style={{ width: 18, height: 18 }} />
            Tài khoản đang hoạt động (Bỏ tích để KHÓA / CẤM tài khoản)
          </label>
        </div>
        <button type="button" className="btn-top btn-top-primary" onClick={save} disabled={saving}>{saving ? '⏳ Đang lưu...' : 'Cập nhật quyền hạn'}</button>
      </div>
    </div>
  );
}

function PasswordCard({ username }: { username: string }) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [saving, setSaving] = useState(false);

  async function reset() {
    if (password.length < 6) return alert(t('Mật khẩu phải có ít nhất 6 ký tự!'));
    if (password !== confirmation) return alert(t('Xác nhận mật khẩu không trùng khớp!'));
    if (!confirm(`${t('Xác nhận đặt lại mật khẩu cho tài khoản')} ${username}?`)) return;
    setSaving(true);
    try {
      await updateUser(username, { password });
      alert(t('Đã đổi mật khẩu thành công!'));
      setPassword('');
      setConfirmation('');
    } catch (error) {
      alert(`${t('Lỗi')}: ${(error as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="panel-box">
      <div className="panel-hdr"><h3>Đặt Lại Mật Khẩu (Admin Reset Password)</h3></div>
      <div className="panel-bdy">
        <div className="form-group" style={{ marginBottom: '1rem' }}>
          <label htmlFor="inputNewPassword" className="form-label" style={LABEL}>Mật khẩu mới</label>
          <input id="inputNewPassword" type="password" autoComplete="new-password" placeholder="Nhập mật khẩu mới ít nhất 6 ký tự" style={INPUT} value={password} onChange={event => setPassword(event.target.value)} />
        </div>
        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
          <label htmlFor="inputConfirmPassword" className="form-label" style={LABEL}>Xác nhận mật khẩu mới</label>
          <input id="inputConfirmPassword" type="password" autoComplete="new-password" placeholder="Nhập lại mật khẩu mới" style={INPUT} value={confirmation} onChange={event => setConfirmation(event.target.value)} />
        </div>
        <button type="button" className="btn-top btn-top-secondary" style={{ color: 'var(--color-danger)' }} onClick={reset} disabled={saving}><Icon name="bolt" /> {saving ? 'Đang lưu...' : 'Đặt lại mật khẩu'}</button>
      </div>
    </div>
  );
}

function UserDetail({ username }: { username: string }) {
  const detail = useApi<{ data: { object: Detail } }>(`/api/v2/user/${encodeURIComponent(username)}`);
  const user = detail.data?.data.object;
  const role = user ? effectiveRole(user) : 'user';
  const name = user?.display_name || username;

  return (
    <>
      <div className="admin-topbar">
        <div className="topbar-title">
          <h1>Hồ Sơ Quản Trị Thành Viên</h1>
          <p>Xem thông tin chi tiết, điều chỉnh phân quyền, đổi mật khẩu và xem lịch sử hoạt động.</p>
        </div>
        <div className="topbar-actions">
          <a href="/admin/users" className="btn-top btn-top-secondary">&larr; Quay lại danh sách</a>
          <a href={`/profile/${encodeURIComponent(username)}`} target="_blank" rel="noopener" className="btn-top btn-top-primary">Xem hồ sơ công khai</a>
        </div>
      </div>

      {detail.error ? <p role="alert" className="panel-box" style={{ padding: '1.5rem', color: 'var(--color-danger)' }}>{detail.error.status === 404 ? 'Không tìm thấy người dùng!' : `⚠ ${detail.error.message}`}</p>
        : !user ? <p role="status" style={{ color: 'var(--color-text-muted)' }}>Đang tải...</p> : (
          <>
            <div className="user-profile-header">
              <div className="user-avatar-lg" aria-hidden="true">{name.charAt(0).toUpperCase()}</div>
              <div>
                <h2 style={{ margin: 0, color: 'var(--color-text)', fontSize: '1.6rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span translate="no">{name}</span>
                  <span className={`badge-v ${BADGES[role][1]}`}>{BADGES[role][0]}</span>
                  {user.is_active === false && <span className="badge-v bv-WA">Đã khóa</span>}
                </h2>
                <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginTop: '0.35rem' }}>
                  Tài khoản: <code style={{ color: 'var(--color-primary)', fontWeight: 700 }} translate="no">{user.username}</code> &bull;{' '}
                  Email: <span translate="no">{user.email || 'Chưa cung cấp'}</span> &bull;{' '}
                  Ngày tạo: <span>{user.date_joined ? new Date(user.date_joined).toLocaleDateString('vi-VN') : '—'}</span>
                </div>
              </div>
            </div>

            <div className="action-grid" style={{ marginBottom: '1.5rem' }}>
              <RoleCard user={user} onSaved={detail.reload} />
              <PasswordCard username={user.username} />
            </div>

            <div className="panel-box">
              <div className="panel-hdr"><h3><Icon name="document" /> Bài nộp gần đây của thành viên</h3></div>
              <div className="panel-bdy" style={{ padding: 0, overflowX: 'auto' }}>
                <table className="admin-tbl">
                  <thead><tr><th>ID</th><th>Bài tập</th><th>Ngôn ngữ</th><th>Kết quả</th><th>Điểm</th><th>Thời gian</th><th>Thời điểm</th><th>Thao tác</th></tr></thead>
                  <tbody>
                    {!user.recent_submissions.length ? <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>Người dùng chưa nộp bài nào.</td></tr>
                      : user.recent_submissions.map(submission => (
                        <tr key={submission.id}>
                          <td><a href={`/submissions/${submission.id}`} target="_blank" rel="noopener" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{`#${submission.id}`}</a></td>
                          <td><code translate="no">{submission.problem}</code></td>
                          <td translate="no">{submission.language}</td>
                          <td><span className={`badge-v ${verdictClass(submission.result)}`}>{submission.result || 'Pending'}</span></td>
                          <td>{submission.points ?? '—'}</td>
                          <td>{formatTime(submission.time)}</td>
                          <td style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{submission.date ? new Date(submission.date).toLocaleDateString('vi-VN') : '—'}</td>
                          <td><a href={`/submissions/${submission.id}`} target="_blank" rel="noopener" className="btn-act">Xem</a></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
    </>
  );
}

export default function UserDetailPage() {
  const [username] = useState(() => query('user') || query('username'));
  if (!username) return <Redirect to="/admin/users" />;
  return <AdminLayout active="/admin/users"><UserDetail username={username} /></AdminLayout>;
}

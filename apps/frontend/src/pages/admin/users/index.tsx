import { useMemo, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { effectiveRole, updateUser, type AdminUser, type Role, type UserUpdate } from '@/features/admin-system/model';
import { VerifiedIcon } from '@/features/admin-system/VerifiedIcon';
import { useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';
import { getTier } from '@/lib/rating';

export const meta: PageMeta = {
  title: 'Quản Lý Người Dùng & Phân Quyền | CodeProOJ Admin',
  css: [
    '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
    '/frontend/css/global/common.css', '/frontend/css/global/icons.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/admin/dashboard.css', '/frontend/css/global/theme.css', '/frontend/css/pages/admin-system-users.css',
    '/frontend/css/global/site-refresh.css',
  ],
};

type Filter = 'all' | 'verified' | Role;
const FILTERS: [Filter, string][] = [
  ['all', 'Tất cả'], ['verified', 'Tích xanh'], ['admin', 'Quản trị viên'], ['teacher', 'Giáo viên'], ['setter', 'Problem Setter'], ['user', 'Thành viên'],
];
const FIELD = { width: '100%', background: 'var(--color-surface, var(--color-bg))', border: '1px solid var(--border-color, var(--color-border))', borderRadius: 6, color: 'var(--color-text, #fff)', padding: '.55rem', fontSize: '.88rem', boxSizing: 'border-box', outline: 'none' } as const;
const LABEL = { display: 'block', fontSize: '.82rem', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '.35rem' } as const;

function RoleBadge({ role }: { role: Role }) {
  if (role === 'admin') return <span className="role-badge-admin">ADMIN</span>;
  if (role === 'setter') return <span className="role-badge-setter">SETTER</span>;
  if (role === 'teacher') {
    return <span title="Giáo viên - Có quyền tạo & quản trị tổ chức" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--color-success)', border: '1px solid rgba(16,185,129,0.35)', fontSize: '.72rem', fontWeight: 800, padding: '.2rem .55rem', borderRadius: 4, display: 'inline-flex', alignItems: 'center', gap: 3 }}>Teacher</span>;
  }
  return <span className="role-badge-user">USER</span>;
}

function EditModal({ user, onClose, onSaved }: { user: AdminUser; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    role: effectiveRole(user), is_active: user.is_active !== false, is_verified: Boolean(user.is_verified),
    rating: user.rating ? String(user.rating) : '', display_name: user.display_name && user.display_name !== user.username ? user.display_name : '',
    email: user.email || '', about: user.about || '', password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm(previous => ({ ...previous, [key]: value }));
  const tier = getTier(form.rating);

  async function save() {
    const body: UserUpdate = {
      role: form.role, is_active: form.is_active, is_verified: form.is_verified,
      display_name: form.display_name.trim(), email: form.email.trim(), about: form.about.trim(),
      ...(form.rating.trim() ? { rating: parseInt(form.rating, 10) } : {}),
      ...(form.password.trim() ? { password: form.password.trim() } : {}),
    };
    setSaving(true);
    try {
      await updateUser(user.username, body);
      alert(`✓ ${t('Đã cập nhật thành công hồ sơ của')} ${user.username}!`);
      onSaved();
    } catch (error) {
      alert(`${t('Lỗi')}: ${(error as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal label={`Quản Trị Thành Viên: ${user.username}`} onClose={onClose} className="modal-content-wide">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color, var(--color-border-subtle))', paddingBottom: '.65rem' }}>
        <div>
          <h3 style={{ margin: 0, color: 'var(--color-text, #fff)', fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '.4rem' }}>
            Quản Trị Thành Viên: <span style={{ color: 'var(--color-primary)' }} translate="no">{user.username}</span>
          </h3>
          <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)', marginTop: 2 }}>Cập nhật hồ sơ, xếp hạng Elo, mật khẩu và trạng thái xác minh.</div>
        </div>
        <button type="button" onClick={onClose} aria-label="Đóng" style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: '1.35rem', cursor: 'pointer' }}>&times;</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        <label className="verified-box" style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
            <VerifiedIcon size={26} />
            <div>
              <div style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: '.92rem' }}>Cấp Tích Xanh chính chủ (Verified Badge)</div>
              <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)' }}>Hiển thị huy hiệu xác minh trên trang cá nhân, bảng xếp hạng và các bài nộp.</div>
            </div>
          </div>
          <input type="checkbox" checked={form.is_verified} onChange={event => set('is_verified', event.target.checked)} style={{ width: 20, height: 20, cursor: 'pointer', accentColor: '#0284c7' }} />
        </label>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <label htmlFor="modalDisplayName" style={LABEL}>Tên hiển thị (Display Name):</label>
            <input id="modalDisplayName" type="text" placeholder="Ví dụ: Nguyễn Văn A" style={FIELD} value={form.display_name} onChange={event => set('display_name', event.target.value)} />
          </div>
          <div>
            <label htmlFor="modalEmail" style={LABEL}>Địa chỉ Email:</label>
            <input id="modalEmail" type="email" placeholder="user@domain.com" style={FIELD} value={form.email} onChange={event => set('email', event.target.value)} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '.35rem' }}>
              <label htmlFor="modalRating" style={{ ...LABEL, marginBottom: 0 }}>Điểm Elo Rating:</label>
              <span style={{ fontSize: '.75rem', fontWeight: 800, padding: '.15rem .45rem', borderRadius: 4, background: `color-mix(in srgb, ${tier.color} 13%, transparent)`, color: tier.color, border: `1px solid color-mix(in srgb, ${tier.color} 40%, transparent)` }}>{tier.name}</span>
            </div>
            <input id="modalRating" type="number" placeholder="Ví dụ: 1500" style={FIELD} value={form.rating} onChange={event => set('rating', event.target.value)} />
          </div>
          <div>
            <label htmlFor="modalRole" style={LABEL}>Vai trò trong hệ thống (Role):</label>
            <select id="modalRole" style={FIELD} value={form.role} onChange={event => set('role', event.target.value as Role)}>
              <option value="admin">Quản trị viên tối cao (Admin / Superuser)</option>
              <option value="teacher">Giáo viên (Teacher / Có quyền tạo tổ chức)</option>
              <option value="setter">Người ra đề (Problem Setter / Staff)</option>
              <option value="user">Thành viên thông thường (Standard User)</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="modalAbout" style={LABEL}>Tiểu sử giới thiệu (Bio / About):</label>
          <textarea id="modalAbout" rows={2} placeholder="Thông tin trường học, sở trường thuật toán..." style={{ ...FIELD, resize: 'vertical' }} value={form.about} onChange={event => set('about', event.target.value)} />
        </div>

        <div>
          <label htmlFor="modalPassword" style={LABEL}>Đặt lại mật khẩu mới (Bỏ trống nếu không đổi):</label>
          <div style={{ position: 'relative' }}>
            <input id="modalPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Nhập mật khẩu mới cho tài khoản..." style={{ ...FIELD, padding: '.55rem 2.5rem .55rem .55rem' }} value={form.password} onChange={event => set('password', event.target.value)} />
            <button type="button" onClick={() => setShowPassword(value => !value)} aria-pressed={showPassword} title="Xem/Ẩn mật khẩu" aria-label="Xem/Ẩn mật khẩu"
              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: '1rem' }}>👁️</button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginTop: '.15rem' }}>
          <input type="checkbox" id="modalActiveInput" checked={form.is_active} onChange={event => set('is_active', event.target.checked)} style={{ width: 16, height: 16, cursor: 'pointer' }} />
          <label htmlFor="modalActiveInput" style={{ fontSize: '.85rem', color: 'var(--color-text, var(--color-text-secondary))', cursor: 'pointer', fontWeight: 600 }}>Kích hoạt tài khoản (Bỏ chọn để khóa tài khoản không cho đăng nhập)</label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.5rem', marginTop: '.75rem', borderTop: '1px solid var(--border-color, var(--color-border-subtle))', paddingTop: '1rem' }}>
          <button type="button" onClick={onClose} className="btn-top btn-top-secondary">Hủy</button>
          <button type="button" onClick={save} disabled={saving} className="btn-top btn-top-primary">{saving ? '⏳ Đang lưu...' : 'Lưu thông tin & Phân quyền'}</button>
        </div>
      </div>
    </Modal>
  );
}

function UserRow({ user, onEdit, onToggled }: { user: AdminUser; onEdit: () => void; onToggled: () => void }) {
  const [busy, setBusy] = useState(false);
  const role = effectiveRole(user);
  const tier = getTier(user.rating);
  const active = user.is_active !== false;
  const displayName = user.display_name && user.display_name !== user.username ? user.display_name : '';

  async function toggle() {
    const action = active ? 'KHÓA tài khoản' : 'MỞ KHÓA tài khoản';
    if (!confirm(`${t(`Bạn có chắc muốn ${action}`)} ${user.username}?`)) return;
    setBusy(true);
    try {
      await updateUser(user.username, { is_active: !active });
      alert(`✓ ${t(`Đã ${action} thành công!`)}`);
      onToggled();
    } catch (error) {
      alert(`${t('Lỗi')}: ${(error as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <tr>
      <td>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
          <div aria-hidden="true" style={{ width: 34, height: 34, borderRadius: '50%', background: 'color-mix(in srgb, var(--color-primary) 15%, transparent)', border: `1px solid color-mix(in srgb, ${tier.color} 40%, transparent)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: tier.color, fontSize: '.85rem' }}>
            {user.username.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <a href={`/profile/${encodeURIComponent(user.username)}`} target="_blank" rel="noopener" style={{ fontWeight: 700, color: 'var(--color-text, #fff)', textDecoration: 'none' }} translate="no">{user.username}</a>
              {user.is_verified && <VerifiedIcon style={{ verticalAlign: 'middle', marginLeft: 4 }} title="Tài khoản đã xác minh (Tích xanh)" />}
            </div>
            <div style={{ fontSize: '.74rem', color: 'var(--color-text-muted)' }} translate={displayName ? 'no' : undefined}>{displayName || tier.name}</div>
          </div>
        </div>
      </td>
      <td style={{ fontFamily: 'monospace', fontSize: '.82rem', color: 'var(--color-text-muted)' }} translate="no">{user.email || '—'}</td>
      <td style={{ textAlign: 'center' }}><RoleBadge role={role} /></td>
      <td style={{ textAlign: 'center' }}>
        <strong style={{ color: tier.color }}>{user.rating || '—'}</strong>
        <div style={{ fontSize: '.7rem', color: tier.color, opacity: 0.85 }}>{tier.name}</div>
      </td>
      <td style={{ textAlign: 'center' }}>
        {user.is_verified ? <span style={{ color: 'var(--color-primary)', fontWeight: 700, fontSize: '.8rem' }}>✓ CÓ</span> : <span style={{ color: 'var(--color-text-dim)', fontSize: '.8rem' }}>—</span>}
      </td>
      <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--color-success)' }}>{user.problem_count || 0}</td>
      <td style={{ textAlign: 'center' }}><span className={`badge-v ${active ? 'bv-AC' : 'bv-WA'}`}>{active ? 'HOẠT ĐỘNG' : 'ĐÃ KHÓA'}</span></td>
      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5 }}>
          <button type="button" onClick={onEdit} className="btn-act" title="Chỉnh sửa hồ sơ, rate, tích xanh, mật khẩu">Sửa hồ sơ</button>
          <button type="button" onClick={toggle} disabled={busy} className={`btn-act${active ? ' btn-act-danger' : ''}`} title={active ? 'Khóa tài khoản' : 'Mở khóa'}>{active ? 'Khóa' : 'Mở'}</button>
        </div>
      </td>
    </tr>
  );
}

function Users() {
  const list = useApi<{ data: { objects: AdminUser[]; total_objects: number } }>('/api/v2/users?page_size=100');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const users = list.data?.data.objects;

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { all: 0, verified: 0, admin: 0, teacher: 0, setter: 0, user: 0 };
    for (const user of users || []) {
      result.all++;
      if (user.is_verified) result.verified++;
      result[effectiveRole(user)]++;
    }
    return result;
  }, [users]);

  const visible = useMemo(() => {
    const text = search.trim().toLowerCase();
    return (users || []).filter(user => {
      const matchesFilter = filter === 'all' || (filter === 'verified' ? user.is_verified : effectiveRole(user) === filter);
      return matchesFilter && [user.username, user.email, user.display_name].some(value => (value || '').toLowerCase().includes(text));
    });
  }, [users, search, filter]);

  const message = list.error ? `Lỗi tải người dùng: ${list.error.message}` : !users ? 'Đang tải danh sách người dùng...' : !visible.length ? 'Không tìm thấy người dùng nào.' : '';
  const total = list.data?.data.total_objects ?? 0;

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div className="topbar-title">
          <h1><Icon name="users" /> Quản Lý Thành Viên &amp; Phân Quyền (User Management)</h1>
          <p>Điều chỉnh điểm Elo Rating, hồ sơ cá nhân, cấp Tích Xanh chính chủ, đổi mật khẩu và phân quyền quản trị.</p>
        </div>
        <div style={{ display: 'flex', gap: '.5rem' }}>
          <input type="text" aria-label="Tìm theo username hoặc email" placeholder="Tìm theo username hoặc email..." value={search} onChange={event => setSearch(event.target.value)}
            style={{ background: 'var(--color-surface, var(--color-bg))', border: '1px solid var(--border-color, var(--color-border))', borderRadius: 8, color: 'var(--color-text, #fff)', padding: '.45rem .85rem', fontSize: '.85rem', width: 280, maxWidth: '100%', outline: 'none' }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {FILTERS.map(([key, label]) => (
          <button key={key} type="button" className="btn-act" aria-pressed={filter === key} onClick={() => setFilter(key)}
            style={filter === key ? { background: 'var(--color-primary)', color: 'var(--color-on-primary)' } : undefined}>{`${label} (${counts[key]})`}</button>
        ))}
      </div>
      {total > (users?.length ?? 0) && <p role="note" style={{ color: 'var(--color-text-muted)', fontSize: '.82rem' }}>{`Đang hiển thị ${users!.length}/${total} tài khoản đầu tiên.`}</p>}

      <div className="panel-box">
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-tbl">
            <thead>
              <tr>
                <th style={{ width: 230 }}>Tài khoản &amp; Tên</th><th>Email</th><th style={{ width: 110, textAlign: 'center' }}>Vai trò</th>
                <th style={{ width: 130, textAlign: 'center' }}>Rating / Hạng</th><th style={{ width: 100, textAlign: 'center' }}>Tích xanh</th>
                <th style={{ width: 90, textAlign: 'center' }}>Bài đã giải</th><th style={{ width: 110, textAlign: 'center' }}>Trạng thái</th>
                <th style={{ width: 220, textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {message ? <tr><td colSpan={8} role={list.error ? 'alert' : undefined} style={{ textAlign: 'center', padding: '3rem', color: list.error ? 'var(--color-danger)' : 'var(--color-text-dim)' }}>{message}</td></tr>
                : visible.map(user => <UserRow key={user.username} user={user} onEdit={() => setEditing(user)} onToggled={list.reload} />)}
            </tbody>
          </table>
        </div>
      </div>
      {editing && <EditModal user={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); void list.reload(); }} />}
    </>
  );
}

export default function UserManagement() {
  return <AdminLayout active="/admin/users"><Users /></AdminLayout>;
}

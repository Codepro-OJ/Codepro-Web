import { useState, type FormEvent } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { VerifiedIcon } from '@/features/admin-system/VerifiedIcon';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Quản lý Tổ chức | CodeProOJ Admin',
  css: [
    // The gateway put theme.css and icons.css first on this page because it had no theme.js.
    '/frontend/css/global/theme.css', '/frontend/css/global/icons.css',
    '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
    '/frontend/css/global/common.css', '/frontend/css/global/icons.css', '/frontend/css/components/table.css',
    '/frontend/css/components/card.css', '/frontend/css/responsive/mobile.css', '/frontend/css/global/theme.css',
    '/frontend/css/pages/admin-system-organizations.css', '/frontend/css/global/site-refresh.css',
  ],
};

interface Org {
  slug: string;
  name: string;
  short_name?: string;
  description?: string;
  website?: string;
  logo?: string;
  verified?: boolean;
  is_open?: boolean;
  member_count?: number;
  contest_count?: number;
  problem_count?: number;
}

type OrgForm = Required<Pick<Org, 'slug' | 'name' | 'short_name' | 'description' | 'website' | 'verified' | 'is_open'>>;
const orgPath = (slug: string) => `/api/v1/organizations/${encodeURIComponent(slug)}/`;
const INPUT = { width: '100%', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '.55rem .85rem', color: 'var(--color-text)', outline: 'none', boxSizing: 'border-box' } as const;
const LABEL = { display: 'block', fontSize: '.82rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 4 } as const;

function TextField({ id, label, value, onChange, required, type = 'text', placeholder }: {
  id: string; label: string; value: string; onChange: (value: string) => void; required?: boolean; type?: string; placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} style={LABEL}>{label}</label>
      <input id={id} type={type} required={required} placeholder={placeholder} style={INPUT} value={value} onChange={event => onChange(event.target.value)} />
    </div>
  );
}

/** Create (org = null) or edit one organization. */
function OrgModal({ org, onClose, onSaved }: { org: Org | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<OrgForm>({
    slug: org?.slug || '', name: org?.name || '', short_name: org?.short_name || '', description: org?.description || '',
    website: org?.website || '', verified: Boolean(org?.verified), is_open: org ? Boolean(org.is_open) : true,
  });
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof OrgForm>(key: K) => (value: OrgForm[K]) => setForm(previous => ({ ...previous, [key]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const { slug, ...fields } = form;
      const result = org ? await api(orgPath(org.slug), { method: 'PATCH', body: fields }) : await api('/api/v1/organizations/', { method: 'POST', body: form });
      alert(result.message);
      onSaved();
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const title = org ? 'Sửa Thông Tin Tổ Chức' : 'Khởi Tạo Tổ Chức Mới';
  return (
    <Modal label={title} onClose={onClose} className="modal-box">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h3 style={{ margin: 0, color: 'var(--color-text)', fontSize: '1.2rem' }}>
          {org ? <>Sửa Thông Tin Tổ Chức: <span style={{ color: 'var(--color-primary)' }} translate="no">{org.slug}</span></> : 'Khởi Tạo Tổ Chức Mới'}
        </h3>
        <button type="button" onClick={onClose} aria-label="Đóng" style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: '1.3rem', cursor: 'pointer' }}>&times;</button>
      </div>
      <form onSubmit={submit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
          <TextField id="org_name" label="Tên đầy đủ *" required value={form.name} onChange={set('name')} placeholder={org ? undefined : 'CodePro Competitive Programming Club'} />
          {org ? <TextField id="org_short_name" label="Tên viết tắt *" required value={form.short_name} onChange={set('short_name')} />
            : <TextField id="org_slug" label="Mã Slug URL *" required value={form.slug} onChange={set('slug')} placeholder="codepro-club (viết thường, không dấu)" />}
        </div>
        {!org && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <TextField id="org_short_name" label="Tên viết tắt *" required value={form.short_name} onChange={set('short_name')} placeholder="CPOJ" />
            <TextField id="org_website" label="Website chính thức" type="url" value={form.website} onChange={set('website')} placeholder="https://codeprooj.com" />
          </div>
        )}
        <div style={{ marginBottom: '1rem' }}>
          <TextField id="org_desc" label={org ? 'Mô tả / Slogan' : 'Mô tả ngắn'} value={form.description} onChange={set('description')} placeholder={org ? undefined : 'Cộng đồng Tin học trẻ Việt Nam'} />
        </div>
        {org && <div style={{ marginBottom: '1rem' }}><TextField id="org_website" label="Website chính thức" type="url" value={form.website} onChange={set('website')} /></div>}
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '.6rem', cursor: 'pointer', color: 'var(--color-primary)', fontSize: '.88rem' }}>
            <input type="checkbox" checked={form.verified} onChange={event => set('verified')(event.target.checked)} style={{ width: 16, height: 16, accentColor: '#0284c7' }} />
            <span>{org ? 'Tích Xanh chính chủ (Verified)' : 'Cấp Tích Xanh chính chủ ngay khi tạo (Verified)'}</span>
          </label>
        </div>
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '.6rem', cursor: 'pointer', color: 'var(--color-text-secondary)', fontSize: '.88rem' }}>
            <input type="checkbox" checked={form.is_open} onChange={event => set('is_open')(event.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--color-primary)' }} />
            <span>{org ? 'Mở đăng ký tự do' : 'Cho phép tự do tham gia không cần duyệt'}</span>
          </label>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem' }}>
          <button type="button" onClick={onClose} className="btn-act">Hủy</button>
          <button type="submit" disabled={saving} className="btn-act btn-act-primary">{saving ? 'Đang lưu...' : org ? 'Lưu thông tin' : 'Tạo tổ chức'}</button>
        </div>
      </form>
    </Modal>
  );
}

function OrgRow({ org, onEdit, onChanged }: { org: Org; onEdit: () => void; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);

  async function send(request: () => Promise<{ message: string }>) {
    setBusy(true);
    try {
      alert((await request()).message);
      onChanged();
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const toggleVerified = () => send(() => api(orgPath(org.slug), { method: 'PATCH', body: { verified: !org.verified } }));
  const remove = () => {
    if (confirm(`${t('Xác nhận XÓA vĩnh viễn tổ chức')} "${org.slug}"?`)) void send(() => api(orgPath(org.slug), { method: 'DELETE' }));
  };
  const small = { padding: '.3rem .6rem', fontSize: '.78rem', marginRight: 3 };

  return (
    <tr>
      <td>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
            <img src={org.logo || '/frontend/assets/icons/org-default.svg'} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '.95rem' }} translate="no">{org.short_name || org.name}</div>
            <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }} translate="no">{org.name}</div>
          </div>
        </div>
      </td>
      <td><code style={{ background: 'var(--color-bg)', color: 'var(--color-primary)', padding: '2px 6px', borderRadius: 4, border: '1px solid var(--color-border-subtle)' }} translate="no">{org.slug}</code></td>
      <td style={{ textAlign: 'center' }}>
        <button type="button" onClick={toggleVerified} disabled={busy} aria-pressed={Boolean(org.verified)} style={{ background: 'none', border: 'none', cursor: 'pointer' }} title="Bấm để bật/tắt tích xanh">
          {org.verified ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 9999, background: 'rgba(56,189,248,.12)', color: 'var(--color-primary)', border: '1px solid rgba(56,189,248,.3)', fontSize: '.75rem', fontWeight: 700 }}>
              <VerifiedIcon size={12} /> Tích xanh
            </span>
          ) : <span style={{ padding: '2px 8px', borderRadius: 4, background: 'var(--color-card)', color: 'var(--color-text-dim)', fontSize: '.75rem' }}>Chưa có</span>}
        </button>
      </td>
      <td style={{ textAlign: 'center', fontWeight: 700 }}>{(org.member_count || 0).toLocaleString()}</td>
      <td style={{ textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: '.85rem' }}>🏆 <strong>{org.contest_count || 0}</strong> • 📝 <strong>{org.problem_count || 0}</strong></td>
      <td style={{ textAlign: 'center' }}>
        <span style={{ fontSize: '.76rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4, background: org.is_open ? 'rgba(16,185,129,.15)' : 'rgba(245,158,11,.15)', color: org.is_open ? 'var(--color-success)' : 'var(--color-warning)' }}>
          {org.is_open ? 'Mở tự do' : 'Cần duyệt'}
        </span>
      </td>
      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
        <a href={`/organizations/${encodeURIComponent(org.slug)}/admin`} className="btn-act" style={{ ...small, background: 'linear-gradient(135deg,var(--color-accent),var(--color-accent))', color: 'var(--color-on-primary)', border: 'none' }}>Quản trị</a>
        <button type="button" onClick={onEdit} className="btn-act" style={small}>Sửa</button>
        <a href={`/organizations/${encodeURIComponent(org.slug)}`} target="_blank" rel="noopener" className="btn-act" style={small}>Xem</a>
        <button type="button" onClick={remove} disabled={busy} className="btn-act" style={{ ...small, color: 'var(--color-danger)' }}>Xóa</button>
      </td>
    </tr>
  );
}

function Stat({ value, label, color }: { value: string | number; label: string; color?: string }) {
  return <div className="stat-card"><div className="stat-num" style={{ color }}>{value}</div><div className="stat-lbl">{label}</div></div>;
}

function Organizations() {
  const [search, setSearch] = useState('');
  const [verified, setVerified] = useState('all');
  const [modal, setModal] = useState<Org | 'new' | null>(null);
  const list = useApi<{ data: Org[] }>(`/api/v1/organizations/?search=${encodeURIComponent(search)}`);
  const orgs = list.data?.data;
  const visible = (orgs || []).filter(org => verified === 'all' || (verified === 'verified') === Boolean(org.verified));
  const message = list.error ? `⚠ ${list.error.message}` : !orgs ? 'Đang tải danh sách tổ chức...' : !visible.length ? 'Không tìm thấy tổ chức nào.' : '';
  const control = { background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '.55rem 1rem', color: 'var(--color-text)', outline: 'none' } as const;

  return (
    <>
      <div className="admin-topbar">
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, margin: 0, color: 'var(--color-text)' }}>Quản Lý Tổ Chức &amp; Cộng Đồng (Organizations)</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '.88rem', marginTop: 4 }}>Quản lý các tổ chức chuyên môn, trường chuyên KHTN, CLB thuật toán và Olympic Tin học.</p>
        </div>
        <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setModal('new')} className="btn-act btn-act-primary"><Icon name="plus" /> Tạo tổ chức mới</button>
          <a href="/organizations" target="_blank" rel="noopener" className="btn-act"><Icon name="globe" /> Trang công khai</a>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        <Stat value={orgs?.length ?? '—'} label="Tổng số tổ chức" />
        <Stat value={orgs ? orgs.filter(org => org.verified).length : '—'} label="Tích xanh xác minh" color="var(--color-primary)" />
        <Stat value={orgs ? orgs.reduce((sum, org) => sum + (org.member_count || 0), 0).toLocaleString() : '—'} label="Tổng thành viên" color="var(--color-success)" />
        <Stat value={orgs ? orgs.filter(org => org.is_open).length : '—'} label="Đang mở tự do" color="var(--color-warning)" />
      </div>

      <div style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)', borderRadius: 12, padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input type="text" aria-label="Tìm tổ chức" placeholder="Tìm theo tên, mã slug, từ khóa..." style={{ ...control, minWidth: 0, width: 280, maxWidth: '100%' }} value={search} onChange={event => setSearch(event.target.value)} />
          <select aria-label="Lọc theo tích xanh" style={{ ...control, padding: '.55rem .85rem' }} value={verified} onChange={event => setVerified(event.target.value)}>
            <option value="all">Tất cả xác minh</option>
            <option value="verified">Đã có tích xanh</option>
            <option value="unverified">Chưa có tích xanh</option>
          </select>
        </div>
      </div>

      <div style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="table-custom" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ width: 280 }}>Tổ chức</th><th>Mã Slug</th><th style={{ textAlign: 'center' }}>Tích xanh</th><th style={{ textAlign: 'center' }}>Thành viên</th>
                <th style={{ textAlign: 'center' }}>Kỳ thi / Bài tập</th><th style={{ textAlign: 'center' }}>Chính sách</th><th style={{ textAlign: 'right', width: 240 }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {message ? <tr><td colSpan={7} role={list.error ? 'alert' : undefined} style={{ textAlign: 'center', padding: '3rem', color: list.error ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>{message}</td></tr>
                : visible.map(org => <OrgRow key={org.slug} org={org} onEdit={() => setModal(org)} onChanged={list.reload} />)}
            </tbody>
          </table>
        </div>
      </div>
      {modal && <OrgModal org={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); void list.reload(); }} />}
    </>
  );
}

export default function OrganizationAdmin() {
  return <AdminLayout active="/admin/organizations"><Organizations /></AdminLayout>;
}

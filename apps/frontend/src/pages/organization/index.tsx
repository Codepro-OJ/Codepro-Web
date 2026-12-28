import { useEffect, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { VerifiedIcon } from '@/features/organization/OrgLayout';
import { ModalActions, OrgModal } from '@/features/organization/OrgModal';
import { orgCss, orgPage, safeUrl, type Envelope, type Organization } from '@/features/organization/model';
import { api, useApi } from '@/lib/api';
import { getToken, getUser } from '@/lib/auth';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Tổ chức & Câu lạc bộ | CodeProOJ', css: orgCss() };

const toSlug = (name: string) => name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function OrgLogo({ org }: { org: Organization }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.4rem', color: 'var(--color-primary)', background: 'linear-gradient(135deg,var(--color-card),var(--color-bg-secondary))' }}>
        {(org.short_name || org.name || 'O').charAt(0).toUpperCase()}
      </div>
    );
  }
  return <img src={safeUrl(org.logo) || '/frontend/assets/icons/org-default.svg'} alt={org.name} loading="lazy" onError={() => setFailed(true)} />;
}

function OrgCard({ org }: { org: Organization }) {
  const description = org.about || org.description || 'Cộng đồng chuyên môn và thuật toán thi đấu trên CodeProOJ.';
  return (
    <div className="org-card">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <div className="org-card-logo"><OrgLogo org={org} /></div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.4rem' }}>
              <h3 className="org-card-title" title={org.short_name || org.name} translate="no">{org.short_name || org.name}</h3>
              {org.verified && <VerifiedIcon size={16} style={{ flexShrink: 0 }} />}
            </div>
            <div className="org-card-subtitle" title={org.name} translate="no">{org.name}</div>
          </div>
        </div>
        <p className="org-card-desc" title={description} translate="no">{description}</p>
      </div>
      <div>
        <div className="org-card-meta">
          <span>{`${(org.member_count || 0).toLocaleString()} thành viên`}</span>
          <span>{`${org.contest_count || 0} kỳ thi`}</span>
          <span>{`${org.problem_count || 0} bài tập`}</span>
        </div>
        <a href={orgPage(org.slug)} className="btn-org-cta" style={{ width: '100%', justifyContent: 'center', boxSizing: 'border-box' }}>Xem</a>
      </div>
    </div>
  );
}

const EMPTY_FORM = { name: '', slug: '', short_name: '', website: '', description: '', is_open: true };

function CreateOrgModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugEdited, setSlugEdited] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (field: keyof typeof EMPTY_FORM, value: string | boolean) => setForm(previous => ({ ...previous, [field]: value }));

  const submit = async () => {
    setBusy(true);
    try {
      const result = await api<Envelope<Organization>>('/api/v1/organizations/', {
        method: 'POST',
        body: { ...form, name: form.name.trim(), slug: form.slug.trim().toLowerCase(), short_name: form.short_name.trim(), website: form.website.trim(), description: form.description.trim() },
      });
      alert(t('Tạo tổ chức mới thành công! Đang chuyển hướng đến trang quản trị tổ chức...'));
      location.href = `/frontend/html/organization/admin/index.html?org=${encodeURIComponent(result.data.slug)}`;
    } catch (error) {
      alert(t((error as Error).message || 'Lỗi tạo tổ chức. Vui lòng kiểm tra lại quyền hạn.'));
      setBusy(false);
    }
  };

  return (
    <OrgModal title="Khởi Tạo Tổ Chức Mới" onClose={onClose} closeStyle={{ fontSize: '1.6rem', lineHeight: 1, padding: '4px 8px' }}
      subtitle={<div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)', marginTop: 2 }}>Dành riêng cho Giáo viên (Teacher) và Quản trị viên hệ thống</div>}>
      <form onSubmit={event => { event.preventDefault(); void submit(); }} style={{ borderTop: '1px solid var(--color-border-subtle)', paddingTop: '1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label className="org-admin-label" htmlFor="new_org_name">Tên tổ chức / CLB *</label>
            <input type="text" id="new_org_name" required className="org-admin-input" placeholder="Ví dụ: CLB Tin Học THPT Chuyên" value={form.name}
              onChange={event => setForm(previous => ({ ...previous, name: event.target.value, slug: slugEdited ? previous.slug : toSlug(event.target.value) }))} />
          </div>
          <div>
            <label className="org-admin-label" htmlFor="new_org_slug">Mã Slug URL *</label>
            <input type="text" id="new_org_slug" required className="org-admin-input" placeholder="clb-tinhoc (không dấu, viết thường)" value={form.slug}
              onChange={event => { setSlugEdited(true); set('slug', event.target.value); }} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label className="org-admin-label" htmlFor="new_org_short_name">Tên viết tắt *</label>
            <input type="text" id="new_org_short_name" required className="org-admin-input" placeholder="CPOJ-CLB" value={form.short_name} onChange={event => set('short_name', event.target.value)} />
          </div>
          <div>
            <label className="org-admin-label" htmlFor="new_org_website">Website hoặc Fanpage</label>
            <input type="url" id="new_org_website" className="org-admin-input" placeholder="https://..." value={form.website} onChange={event => set('website', event.target.value)} />
          </div>
        </div>
        <div className="org-admin-form-group">
          <label className="org-admin-label" htmlFor="new_org_desc">Mô tả giới thiệu tổ chức</label>
          <textarea id="new_org_desc" className="org-admin-textarea" style={{ height: 75, resize: 'vertical' }} placeholder="Giới thiệu về mục tiêu hoạt động, thành viên và các kỳ thi..." value={form.description} onChange={event => set('description', event.target.value)} />
        </div>
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '.6rem', color: 'var(--color-text-secondary)', fontSize: '.85rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.is_open} onChange={event => set('is_open', event.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--color-primary)' }} />
            <span><strong>Mở đăng ký tự do:</strong> Người dùng có thể bấm tham gia ngay không cần chờ duyệt</span>
          </label>
        </div>
        <ModalActions onCancel={onClose} busy={busy} label="Xác nhận tạo tổ chức" busyLabel="⏳ Đang tạo tổ chức..."
          style={{ borderTop: '1px solid var(--color-border-subtle)', paddingTop: '1rem' }} />
      </form>
    </OrgModal>
  );
}

export default function OrganizationList() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [canCreate, setCanCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const list = useApi<Envelope<Organization[]>>(`/api/v1/organizations/?search=${encodeURIComponent(query)}`);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  // Display only: the API decides who may create. Teachers are recognised from the cached profile of the same account.
  useEffect(() => {
    const cached = getUser();
    if (!getToken() && !/(?:^|;\s*)(?:sessionid|cp_session)=/.test(document.cookie)) return;
    api('/api/v1/auth/me').then(body => {
      const current = body?.authenticated && body.user;
      if (current && (current.is_staff === true || current.is_superuser === true || (cached?.id === current.id && cached?.role === 'teacher'))) setCanCreate(true);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    document.body.style.overflow = creating ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [creating]);

  const orgs = list.data?.data;
  return (
    <>
      <Navbar />
      <main className="org-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-text)', margin: 0, display: 'flex', alignItems: 'center', gap: '.6rem', letterSpacing: '-0.02em' }}>Tổ chức</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '.92rem', marginTop: 6, lineHeight: 1.5 }}>Trường, câu lạc bộ và đội tuyển trên CodeProOJ.</p>
          </div>
          <div style={{ display: 'flex', gap: '.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <input type="text" className="org-search-input" aria-label="Tìm kiếm tổ chức" placeholder="Tìm kiếm tổ chức theo tên, mã viết tắt..." value={search} onChange={event => setSearch(event.target.value)} />
            {canCreate && (
              <button type="button" onClick={() => setCreating(true)} className="btn-org-cta" style={{ display: 'inline-flex', padding: '.65rem 1.25rem', fontSize: '.88rem', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <Icon name="plus" /> Tạo tổ chức mới
              </button>
            )}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
          {list.error ? (
            <div role="alert" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-danger)', gridColumn: '1/-1' }}>
              <p>{`Lỗi kết nối máy chủ khi tải danh sách tổ chức: ${list.error.message}`}</p>
              <button type="button" onClick={() => void list.reload()} className="btn-org-outline" style={{ marginTop: '0.75rem', cursor: 'pointer' }}>Thử lại</button>
            </div>
          ) : !orgs ? (
            <div role="status" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)', gridColumn: '1/-1' }}>Đang tải danh sách tổ chức...</div>
          ) : !orgs.length ? (
            <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--color-text-muted)', gridColumn: '1/-1', background: 'var(--color-surface)', border: '1px dashed var(--color-card-border)', borderRadius: 12 }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔍</div>
              <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--color-text)' }}>Không tìm thấy tổ chức nào phù hợp</div>
              <p style={{ fontSize: '0.85rem', marginTop: '0.35rem' }}>Thử tìm kiếm với từ khóa khác hoặc xóa bộ lọc.</p>
            </div>
          ) : orgs.map(org => <OrgCard key={org.slug} org={org} />)}
        </div>
      </main>
      {creating && <CreateOrgModal onClose={() => setCreating(false)} />}
    </>
  );
}

import { useEffect, useState } from 'react';
import { Icon } from '@/components/Icon';
import { AdminHeader, OrgAdminLayout } from '@/features/organization/OrgAdminLayout';
import { orgApi, orgCss, type Organization } from '@/features/organization/model';
import { api } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Cài đặt Tổ chức | CodeProOJ', css: orgCss({ admin: true }) };

function SettingsForm({ slug, org }: { slug: string; org: Organization }) {
  const [form, setForm] = useState({
    name: org.name || '', short_name: org.short_name || '', description: org.description || '', about: org.about || '',
    website: org.website || '', logo: org.logo || '', is_open: Boolean(org.is_open), verified: Boolean(org.verified),
  });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(timer);
  }, [saved]);
  const text = (field: 'name' | 'short_name' | 'description' | 'about' | 'website' | 'logo') => ({
    id: `set_${field}`, value: form[field], onChange: (event: { target: { value: string } }) => setForm(previous => ({ ...previous, [field]: event.target.value })),
  });
  const save = async () => {
    setBusy(true);
    try {
      await api(orgApi(slug), { method: 'PATCH', body: form });
      setSaved(true);
    } catch (error) {
      alert(t((error as Error).message || 'Có lỗi xảy ra khi lưu.'));
    } finally {
      setBusy(false);
    }
  };
  const check = { width: 18, height: 18 };
  return (
    <form onSubmit={event => { event.preventDefault(); void save(); }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        <div className="org-admin-form-group"><label className="org-admin-label" htmlFor="set_name">Tên đầy đủ của Tổ chức *</label><input type="text" className="org-admin-input" required {...text('name')} /></div>
        <div className="org-admin-form-group"><label className="org-admin-label" htmlFor="set_short_name">Tên viết tắt (Short Name / Acronym) *</label><input type="text" className="org-admin-input" required {...text('short_name')} /></div>
      </div>
      <div className="org-admin-form-group"><label className="org-admin-label" htmlFor="set_description">Mô tả ngắn gọn (Slogan / Headline)</label><input type="text" className="org-admin-input" {...text('description')} /></div>
      <div className="org-admin-form-group"><label className="org-admin-label" htmlFor="set_about">Giới thiệu chi tiết (Markdown / Text)</label><textarea className="org-admin-textarea" rows={4} {...text('about')} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        <div className="org-admin-form-group"><label className="org-admin-label" htmlFor="set_website">Website chính thức</label><input type="url" className="org-admin-input" placeholder="https://..." {...text('website')} /></div>
        <div className="org-admin-form-group"><label className="org-admin-label" htmlFor="set_logo">Đường dẫn Logo (URL / Path)</label><input type="text" className="org-admin-input" placeholder="/frontend/assets/icons/org-default.svg" {...text('logo')} /></div>
      </div>
      <div className="org-admin-form-group">
        <label style={{ display: 'flex', alignItems: 'center', gap: '.65rem', cursor: 'pointer', color: 'var(--color-text)', fontSize: '.9rem' }}>
          <input type="checkbox" checked={form.is_open} onChange={event => setForm(previous => ({ ...previous, is_open: event.target.checked }))} style={{ ...check, accentColor: 'var(--color-primary)' }} />
          <span><strong>Mở đăng ký tự do:</strong> Người dùng có thể tự bấm tham gia ngay mà không cần phê duyệt</span>
        </label>
      </div>
      <div className="org-admin-form-group">
        <label style={{ display: 'flex', alignItems: 'center', gap: '.65rem', cursor: 'pointer', color: 'var(--color-primary)', fontSize: '.9rem' }}>
          <input type="checkbox" checked={form.verified} onChange={event => setForm(previous => ({ ...previous, verified: event.target.checked }))} style={{ ...check, accentColor: '#0284c7' }} />
          <span><strong>Tích xanh xác minh (Verified Organization):</strong> Hiển thị huy hiệu chính chủ</span>
        </label>
      </div>
      <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border-subtle)', display: 'flex', gap: '1rem' }}>
        <button type="submit" className="btn-org-cta" disabled={busy}><Icon name="save" /> {busy ? 'Đang lưu...' : 'Lưu Thay Đổi'}</button>
        {saved && <span role="status" style={{ color: 'var(--color-success)', fontWeight: 600, fontSize: '.9rem', alignSelf: 'center' }}>✓ Đã lưu cài đặt thành công!</span>}
      </div>
    </form>
  );
}

export default function OrganizationAdminSettings() {
  return (
    <OrgAdminLayout active="settings">
      {(slug, org) => (
        <>
          <AdminHeader title="Cài Đặt Hồ Sơ & Thông Tin Tổ Chức" description="Quản lý tên gọi, thương hiệu, liên kết website và chính sách gia nhập." />
          <SettingsForm slug={slug} org={org} />
        </>
      )}
    </OrgAdminLayout>
  );
}

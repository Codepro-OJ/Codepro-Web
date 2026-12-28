import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { AdminHeader, EmptyRow, OrgAdminLayout } from '@/features/organization/OrgAdminLayout';
import { ModalActions, OrgModal } from '@/features/organization/OrgModal';
import { dateVi, orgApi, orgCss, orgWrite, type Announcement, type Envelope } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Quản lý Thông báo Tổ chức | CodeProOJ', css: orgCss({ table: true, admin: true }) };

function CreateModal({ slug, onClose, onDone }: { slug: string; onClose: () => void; onDone: () => void }) {
  const [form, setForm] = useState({ title: '', badge_type: 'info', content: '' });
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const ok = await orgWrite(orgApi(slug, 'announcements/'), 'POST', form);
    setBusy(false);
    if (ok) { onClose(); onDone(); }
  };
  return (
    <OrgModal title="Phát Hành Thông Báo Mới" onClose={onClose}>
      <form onSubmit={event => { event.preventDefault(); void submit(); }}>
        <div className="org-admin-form-group">
          <label className="org-admin-label" htmlFor="ann_title">Tiêu đề thông báo *</label>
          <input type="text" id="ann_title" className="org-admin-input" required placeholder="Nhập tiêu đề" value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} />
        </div>
        <div className="org-admin-form-group">
          <label className="org-admin-label" htmlFor="ann_badge_type">Loại thông báo (Badge Type) *</label>
          <select id="ann_badge_type" className="org-admin-select" value={form.badge_type} onChange={event => setForm({ ...form, badge_type: event.target.value })}>
            <option value="info">Info (Thông tin chung - Xanh dương)</option>
            <option value="success">Success (Thành công / Chúc mừng - Xanh lá)</option>
            <option value="warning">Warning (Cảnh báo / Lịch thi - Vàng)</option>
            <option value="danger">Danger (Khẩn cấp / Bảo trì - Đỏ)</option>
          </select>
        </div>
        <div className="org-admin-form-group">
          <label className="org-admin-label" htmlFor="ann_content">Nội dung thông báo *</label>
          <textarea id="ann_content" className="org-admin-textarea" rows={4} required placeholder="Chi tiết nội dung thông báo..." value={form.content} onChange={event => setForm({ ...form, content: event.target.value })} />
        </div>
        <ModalActions onCancel={onClose} busy={busy} label="Phát hành ngay" style={{ marginTop: '1.5rem' }} />
      </form>
    </OrgModal>
  );
}

function Row({ slug, item, onChange }: { slug: string; item: Announcement; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const remove = async () => {
    if (!confirm(t(`Bạn có chắc chắn muốn xóa thông báo "${item.title}" không?`))) return;
    setBusy(true);
    if (await orgWrite(orgApi(slug, 'announcements/'), 'DELETE', { id: item.id })) onChange();
    setBusy(false);
  };
  return (
    <tr>
      <td><strong style={{ color: 'var(--color-text)' }} translate="no">{item.title}</strong></td>
      <td style={{ textAlign: 'center' }}><span style={{ fontSize: '.76rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4, background: 'var(--color-bg)', border: '1px solid var(--color-border)', color: 'var(--color-primary)' }}>{(item.badge_type || 'info').toUpperCase()}</span></td>
      <td style={{ color: 'var(--color-text-secondary)', fontSize: '.85rem', maxWidth: 320, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} translate="no">{item.content}</td>
      <td style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '.82rem' }}>{dateVi(item.created_at)}</td>
      <td style={{ textAlign: 'center' }}><span style={{ color: 'var(--color-success)', fontWeight: 700, fontSize: '.82rem' }}>● Đang phát</span></td>
      <td style={{ textAlign: 'right' }}>
        <button type="button" onClick={() => void remove()} disabled={busy} className="btn-org-outline" style={{ padding: '.3rem .65rem', fontSize: '.78rem', color: 'var(--color-danger)', borderColor: 'rgba(239,68,68,.3)' }}>Xóa</button>
      </td>
    </tr>
  );
}

function Announcements({ slug }: { slug: string }) {
  const [creating, setCreating] = useState(false);
  const list = useApi<Envelope<Announcement[]>>(orgApi(slug, 'announcements/'));
  const items = list.data?.data;
  return (
    <>
      <AdminHeader title="Quản Lý Thông Báo Chính Thức" description="Phát hành thông báo khẩn, lịch bảo trì và thông tin quan trọng tới toàn bộ thành viên.">
        <button type="button" onClick={() => setCreating(true)} className="btn-org-cta" style={{ fontSize: '.84rem' }}><Icon name="plus" /> Phát hành thông báo mới</button>
      </AdminHeader>
      <div style={{ overflowX: 'auto' }}>
        <table className="table-custom" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>Tiêu đề thông báo</th><th style={{ textAlign: 'center' }}>Phân loại</th><th>Nội dung tóm tắt</th>
              <th style={{ textAlign: 'center' }}>Ngày đăng</th><th style={{ textAlign: 'center' }}>Trạng thái</th><th style={{ textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {list.error ? <EmptyRow span={6} error>{list.error.message}</EmptyRow>
              : !items ? <EmptyRow span={6}>Đang tải danh sách thông báo...</EmptyRow>
                : !items.length ? <EmptyRow span={6}>Chưa có thông báo nào.</EmptyRow>
                  : items.map(item => <Row key={item.id} slug={slug} item={item} onChange={() => void list.reload()} />)}
          </tbody>
        </table>
      </div>
      {creating && <CreateModal slug={slug} onClose={() => setCreating(false)} onDone={() => void list.reload()} />}
    </>
  );
}

export default function OrganizationAdminAnnouncements() {
  return <OrgAdminLayout active="announcements">{slug => <Announcements slug={slug} />}</OrgAdminLayout>;
}

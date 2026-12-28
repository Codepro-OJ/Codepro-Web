import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { AdminHeader, EmptyRow, OrgAdminLayout } from '@/features/organization/OrgAdminLayout';
import { ModalActions, OrgModal } from '@/features/organization/OrgModal';
import { dateVi, orgApi, orgCss, orgWrite, type Envelope, type Invitation, type Role } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Lời mời Tổ chức | CodeProOJ', css: orgCss({ table: true, admin: true }) };

function InviteModal({ slug, roles, onClose, onDone }: { slug: string; roles: Role[]; onClose: () => void; onDone: () => void }) {
  const [form, setForm] = useState({ username: '', email: '', role_id: String(roles[0]?.id ?? '') });
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const ok = await orgWrite(orgApi(slug, 'admin/invitations/'), 'POST', { ...form, username: form.username.trim(), email: form.email.trim() });
    setBusy(false);
    if (ok) { onClose(); onDone(); }
  };
  return (
    <OrgModal title="Gửi Lời Mời Tham Gia" onClose={onClose}>
      <form onSubmit={event => { event.preventDefault(); void submit(); }}>
        <div className="org-admin-form-group">
          <label className="org-admin-label" htmlFor="inv_username">Tên người dùng (Username) *</label>
          <input type="text" id="inv_username" className="org-admin-input" required placeholder="Nhập username" value={form.username} onChange={event => setForm({ ...form, username: event.target.value })} />
        </div>
        <div className="org-admin-form-group">
          <label className="org-admin-label" htmlFor="inv_email">Email liên hệ (Tùy chọn)</label>
          <input type="email" id="inv_email" className="org-admin-input" placeholder="user@gmail.com" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} />
        </div>
        <div className="org-admin-form-group">
          <label className="org-admin-label" htmlFor="inv_role_id">Vai trò trao quyền *</label>
          <select id="inv_role_id" className="org-admin-select" value={form.role_id} onChange={event => setForm({ ...form, role_id: event.target.value })}>
            {roles.map(role => <option key={role.id} value={role.id} translate="no">{role.name}</option>)}
          </select>
        </div>
        <ModalActions onCancel={onClose} busy={busy} label="Gửi lời mời" style={{ marginTop: '1.5rem' }} />
      </form>
    </OrgModal>
  );
}

function Invitations({ slug }: { slug: string }) {
  const [inviting, setInviting] = useState(false);
  const list = useApi<Envelope<Invitation[]>>(orgApi(slug, 'admin/invitations/'));
  const roles = useApi<Envelope<Role[]>>(orgApi(slug, 'admin/roles/'));
  const items = list.data?.data;
  return (
    <>
      <AdminHeader title="Lời Mời Gia Nhập Tổ Chức" description="Gửi lời mời trực tiếp tới username hoặc email cùng vai trò tương ứng.">
        <button type="button" onClick={() => setInviting(true)} disabled={!roles.data} className="btn-org-cta" style={{ fontSize: '.84rem' }}><Icon name="plus" /> Gửi lời mời mới</button>
      </AdminHeader>
      <div style={{ overflowX: 'auto' }}>
        <table className="table-custom" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>Người được mời</th><th>Email</th><th style={{ textAlign: 'center' }}>Vai trò chỉ định</th>
              <th>Người gửi mời</th><th style={{ textAlign: 'center' }}>Trạng thái</th><th style={{ textAlign: 'right' }}>Ngày gửi</th>
            </tr>
          </thead>
          <tbody>
            {list.error ? <EmptyRow span={6} error>{list.error.message}</EmptyRow>
              : !items ? <EmptyRow span={6}>Đang tải danh sách lời mời...</EmptyRow>
                : !items.length ? <EmptyRow span={6}>Chưa có lời mời nào được gửi.</EmptyRow>
                  : items.map(item => (
                    <tr key={item.id}>
                      <td><strong style={{ color: 'var(--color-primary)' }} translate="no">{item.invitee_username}</strong></td>
                      <td style={{ color: 'var(--color-text-muted)' }} translate="no">{item.email || '—'}</td>
                      <td style={{ textAlign: 'center' }}><span style={{ fontSize: '.76rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4, background: 'var(--color-bg)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }} translate="no">{item.role_name}</span></td>
                      <td style={{ color: 'var(--color-text-secondary)' }} translate="no">{item.inviter_username}</td>
                      <td style={{ textAlign: 'center' }}><span style={{ fontSize: '.76rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4, background: 'rgba(245,158,11,.15)', color: 'var(--color-warning)' }}>{item.status.toUpperCase()}</span></td>
                      <td style={{ textAlign: 'right', color: 'var(--color-text-dim)', fontSize: '.82rem' }}>{dateVi(item.created_at)}</td>
                    </tr>
                  ))}
          </tbody>
        </table>
      </div>
      {inviting && roles.data && <InviteModal slug={slug} roles={roles.data.data} onClose={() => setInviting(false)} onDone={() => void list.reload()} />}
    </>
  );
}

export default function OrganizationAdminInvitations() {
  return <OrgAdminLayout active="invitations">{slug => <Invitations slug={slug} />}</OrgAdminLayout>;
}

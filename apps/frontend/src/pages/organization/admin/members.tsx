import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { AdminHeader, EmptyRow, OrgAdminLayout } from '@/features/organization/OrgAdminLayout';
import { ModalActions, OrgModal } from '@/features/organization/OrgModal';
import { orgApi, orgCss, orgWrite, type Envelope, type Member, type Role } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';
import { getTier } from '@/lib/rating';

export const meta: PageMeta = { title: 'Quản lý Thành viên Tổ chức | CodeProOJ', css: orgCss({ table: true, admin: true }) };

const filter = { background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 8, color: 'var(--color-text)', outline: 'none' };
const small = { padding: '.3rem .65rem', fontSize: '.78rem' };

function AddMemberModal({ slug, roles, onClose, onDone }: { slug: string; roles: Role[]; onClose: () => void; onDone: () => void }) {
  const [username, setUsername] = useState('');
  const [role, setRole] = useState(() => roles.find(item => item.is_default)?.name || 'Member');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const ok = await orgWrite(orgApi(slug, 'members/'), 'POST', { username: username.trim(), role });
    setBusy(false);
    if (ok) { onClose(); onDone(); }
  };
  return (
    <OrgModal title="Thêm Thành Viên Vào Tổ Chức" onClose={onClose}>
      <form onSubmit={event => { event.preventDefault(); void submit(); }}>
        <div className="org-admin-form-group">
          <label className="org-admin-label" htmlFor="add_username">Tên tài khoản (Username) *</label>
          <input type="text" id="add_username" className="org-admin-input" required placeholder="Nhập username" value={username} onChange={event => setUsername(event.target.value)} />
        </div>
        <div className="org-admin-form-group">
          <label className="org-admin-label" htmlFor="add_role">Chỉ định Vai trò *</label>
          <select id="add_role" className="org-admin-select" value={role} onChange={event => setRole(event.target.value)}>
            {roles.map(item => <option key={item.id} value={item.name} translate="no">{item.name}</option>)}
          </select>
        </div>
        <ModalActions onCancel={onClose} busy={busy} label="Thêm ngay" style={{ marginTop: '1.5rem' }} />
      </form>
    </OrgModal>
  );
}

function MemberRow({ slug, member, roles, onChange }: { slug: string; member: Member; roles: Role[]; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const run = async (method: string, body?: unknown) => {
    setBusy(true);
    await orgWrite(orgApi(slug, `members/${encodeURIComponent(member.username)}/`), method, body);
    setBusy(false);
    onChange();
  };
  const active = member.status === 'active';
  const toggleBan = () => {
    if (confirm(t(`Bạn có chắc chắn muốn ${active ? 'CẤM' : 'GỠ CẤM'} thành viên ${member.username}?`))) void run('PATCH', { status: active ? 'banned' : 'active' });
  };
  const remove = () => {
    if (confirm(t(`Xác nhận xóa ${member.username} khỏi tổ chức?`))) void run('DELETE');
  };
  const options = roles.some(role => role.name === member.role_name) ? roles.map(role => role.name) : [member.role_name, ...roles.map(role => role.name)];
  return (
    <tr>
      <td>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.65rem' }}>
          <div aria-hidden="true" style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--color-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--color-primary)', border: '1px solid var(--color-border)' }}>{member.username.charAt(0).toUpperCase()}</div>
          <div>
            <a href={`/profile/${encodeURIComponent(member.username)}`} style={{ fontWeight: 700, color: 'var(--color-primary)', textDecoration: 'none' }} translate="no">{member.username}</a>
            <div style={{ fontSize: '.76rem', color: 'var(--color-text-muted)' }} translate="no">{member.display_name}</div>
          </div>
        </div>
      </td>
      <td style={{ textAlign: 'center' }}>
        <select aria-label={`Vai trò của ${member.username}`} value={member.role_name} disabled={busy} onChange={event => void run('PATCH', { role: event.target.value })}
          style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 6, padding: '3px 8px', color: member.role_color, fontWeight: 700, fontSize: '.8rem', outline: 'none' }}>
          {options.map(name => <option key={name} value={name} translate="no">{name}</option>)}
        </select>
      </td>
      <td style={{ textAlign: 'center' }}>
        <span style={{ fontSize: '.76rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4, ...(active ? { background: 'rgba(16,185,129,.15)', color: 'var(--color-success)' } : { background: 'rgba(239,68,68,.15)', color: 'var(--color-danger)' }) }}>{member.status.toUpperCase()}</span>
      </td>
      <td style={{ textAlign: 'center', fontWeight: 700, color: getTier(member.rating).color }}>{member.rating}</td>
      <td style={{ textAlign: 'right' }}>
        <button type="button" onClick={toggleBan} disabled={busy} className="btn-org-outline" style={{ ...small, marginRight: '.35rem', color: active ? 'var(--color-warning)' : 'var(--color-success)' }}>{active ? 'Cấm' : 'Gỡ cấm'}</button>
        <button type="button" onClick={remove} disabled={busy} className="btn-org-outline" style={{ ...small, color: 'var(--color-danger)' }}>Xóa</button>
      </td>
    </tr>
  );
}

function Members({ slug }: { slug: string }) {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [adding, setAdding] = useState(false);
  const roles = useApi<Envelope<Role[]>>(orgApi(slug, 'admin/roles/'));
  const list = useApi<Envelope<Member[]>>(orgApi(slug, `members/?role=${encodeURIComponent(role)}&search=${encodeURIComponent(search)}`));
  const roleList = roles.data?.data || [];
  const members = list.data?.data;
  return (
    <>
      <AdminHeader title="Quản Lý Thành Viên Tổ Chức" description="Phân quyền vai trò, quản lý trạng thái, thêm và gỡ thành viên khỏi tổ chức.">
        <button type="button" onClick={() => setAdding(true)} className="btn-org-cta" style={{ fontSize: '.84rem' }}><Icon name="plus" /> Thêm thành viên</button>
      </AdminHeader>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <input type="text" aria-label="Tìm kiếm thành viên" placeholder="Tìm kiếm theo username, họ tên..." value={search} onChange={event => setSearch(event.target.value)} style={{ ...filter, padding: '.55rem 1rem', minWidth: 260 }} />
        <select aria-label="Lọc theo vai trò" value={role} onChange={event => setRole(event.target.value)} style={{ ...filter, padding: '.55rem .85rem' }}>
          <option value="all">Tất cả vai trò</option>
          {roleList.map(item => <option key={item.id} value={item.name} translate="no">{item.name}</option>)}
        </select>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="table-custom" style={{ width: '100%' }}>
          <thead>
            <tr><th>Thành viên</th><th style={{ textAlign: 'center' }}>Vai trò</th><th style={{ textAlign: 'center' }}>Trạng thái</th><th style={{ textAlign: 'center' }}>Rating</th><th style={{ textAlign: 'right' }}>Hành động</th></tr>
          </thead>
          <tbody>
            {list.error ? <EmptyRow span={5} error>{list.error.message}</EmptyRow>
              : !members ? <EmptyRow span={5}>Đang tải danh sách thành viên...</EmptyRow>
                : !members.length ? <EmptyRow span={5}>Không tìm thấy thành viên nào.</EmptyRow>
                  : members.map(member => <MemberRow key={member.id} slug={slug} member={member} roles={roleList} onChange={() => void list.reload()} />)}
          </tbody>
        </table>
      </div>
      {adding && <AddMemberModal slug={slug} roles={roleList} onClose={() => setAdding(false)} onDone={() => void list.reload()} />}
    </>
  );
}

export default function OrganizationAdminMembers() {
  return <OrgAdminLayout active="members">{slug => <Members slug={slug} />}</OrgAdminLayout>;
}

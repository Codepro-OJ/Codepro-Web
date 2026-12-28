import { useState } from 'react';
import { OrgLayout, VerifiedIcon } from '@/features/organization/OrgLayout';
import { FILTER_STYLE, dateVi, orgApi, orgCss, type Envelope, type Member, type Role } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';
import { getTier } from '@/lib/rating';

export const meta: PageMeta = { title: 'Thành viên Tổ chức | CodeProOJ', css: orgCss({ table: true }) };

const row = { textAlign: 'center', padding: '2.5rem', color: 'var(--color-text-muted)' } as const;

function Members({ slug }: { slug: string }) {
  const [role, setRole] = useState('all');
  const [search, setSearch] = useState('');
  const roles = useApi<Envelope<Role[]>>(orgApi(slug, 'admin/roles/'));
  const list = useApi<Envelope<Member[]> & { total?: number }>(orgApi(slug, `members/?role=${encodeURIComponent(role)}&search=${encodeURIComponent(search)}`));
  const members = list.data?.data;
  return (
    <div className="org-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 className="org-panel-title">{`Danh Sách Thành Viên (${list.data?.total ?? members?.length ?? 0})`}</h3>
        <div style={{ display: 'flex', gap: '.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <select aria-label="Lọc theo vai trò" value={role} onChange={event => setRole(event.target.value)} style={{ ...FILTER_STYLE, padding: '.55rem .85rem' }}>
            <option value="all">Tất cả vai trò</option>
            {roles.data?.data.map(item => <option key={item.id} value={item.name} translate="no">{item.name}</option>)}
          </select>
          <input type="text" aria-label="Tìm thành viên" placeholder="Tìm thành viên..." value={search} onChange={event => setSearch(event.target.value)} style={{ ...FILTER_STYLE, padding: '.55rem .95rem', minWidth: 220 }} />
        </div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="table-custom" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: 50 }}>#</th><th>Thành viên</th><th style={{ textAlign: 'center' }}>Vai trò</th>
              <th style={{ textAlign: 'center' }}>Rating Elo</th><th style={{ textAlign: 'center' }}>Bài đã giải</th><th style={{ textAlign: 'right' }}>Ngày tham gia</th>
            </tr>
          </thead>
          <tbody>
            {list.error ? <tr><td colSpan={6} role="alert" style={{ ...row, color: 'var(--color-danger)' }}>{list.error.message}</td></tr>
              : !members ? <tr><td colSpan={6} role="status" style={row}>Đang tải danh sách thành viên...</td></tr>
                : !members.length ? <tr><td colSpan={6} style={row}>Không tìm thấy thành viên nào.</td></tr>
                  : members.map((member, index) => (
                    <tr key={member.id}>
                      <td style={{ color: 'var(--color-text-dim)', fontWeight: 700 }}>{index + 1}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                          <div aria-hidden="true" style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--color-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--color-primary)', border: '1px solid var(--color-border)' }}>{member.username.charAt(0).toUpperCase()}</div>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '.35rem' }}>
                              <a href={`/profile/${encodeURIComponent(member.username)}`} style={{ fontWeight: 700, color: 'var(--color-primary)', textDecoration: 'none' }} translate="no">{member.username}</a>
                              {member.is_verified && <VerifiedIcon />}
                            </div>
                            <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)' }} translate="no">{member.display_name}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}><span style={{ fontSize: '.78rem', fontWeight: 700, padding: '.25rem .65rem', borderRadius: 6, background: 'rgba(255,255,255,.08)', color: member.role_color }} translate="no">{member.role_name}</span></td>
                      <td style={{ textAlign: 'center' }}><strong style={{ color: getTier(member.rating).color }}>{member.rating}</strong><div style={{ fontSize: '.75rem', color: getTier(member.rating).color }}>{getTier(member.rating).name}</div></td>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>{member.solved_count}</td>
                      <td style={{ textAlign: 'right', color: 'var(--color-text-muted)', fontSize: '.84rem' }}>{dateVi(member.joined_at)}</td>
                    </tr>
                  ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function OrganizationMembers() {
  return <OrgLayout tab="members" title={meta.title}>{slug => <Members slug={slug} />}</OrgLayout>;
}

import { Fragment } from 'react';
import { AdminHeader, EmptyRow, OrgAdminLayout } from '@/features/organization/OrgAdminLayout';
import { orgApi, orgCss, roleGrants, type Envelope, type Role } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Ma trận Phân quyền Tổ chức | CodeProOJ', css: orgCss({ table: true, admin: true }) };

/** [tokens shown, description]; the first token is the one the API checks. */
const ROWS: [string[], string][] = [
  [['organization.view'], 'Xem trang tổng quan, danh sách bài tập & thành viên'],
  [['organization.edit'], 'Cập nhật hồ sơ, thương hiệu, website, cấu hình tổ chức'],
  [['member.view'], 'Xem danh sách và hồ sơ thành viên trong tổ chức'],
  [['member.add', 'invite'], 'Thêm trực tiếp hoặc gửi lời mời thành viên'],
  [['member.remove', 'ban'], 'Xóa hoặc cấm thành viên khỏi tổ chức'],
  [['member.manage'], 'Thay đổi vai trò (Role) và phân cấp bậc thành viên'],
  [['contest.create', 'edit'], 'Gán, khởi tạo và thiết lập cuộc thi thuật toán'],
  [['problem.create', 'edit'], 'Gán và quản lý bài tập chuyên đề trong tổ chức'],
  [['blog.create', 'edit'], 'Đăng tải và biên tập bài viết, blog tin tức'],
  [['announcement.create'], 'Phát hành thông báo chính thức có huy hiệu nổi bật'],
];

function Matrix({ slug }: { slug: string }) {
  const list = useApi<Envelope<Role[]>>(orgApi(slug, 'admin/roles/'));
  const roles = list.data?.data;
  const span = 2 + (roles?.length || 0);
  return (
    <>
      <AdminHeader title="Ma Trận Phân Quyền Tổ Chức (Permissions Matrix)" description="Quy tắc kiểm soát truy cập dựa trên vai trò (Role-Based Access Control) cho từng tính năng." />
      <div style={{ overflowX: 'auto' }}>
        <table className="table-custom" style={{ width: '100%', fontSize: '.88rem' }}>
          <thead>
            <tr>
              <th style={{ width: 240 }}>Mã quyền (Permission Token)</th><th>Mô tả chức năng</th>
              {roles?.map(role => <th key={role.id} style={{ textAlign: 'center', color: role.color }} translate="no">{role.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {list.error ? <EmptyRow span={span} error>{list.error.message}</EmptyRow>
              : !roles ? <EmptyRow span={span}>Đang tải danh sách vai trò...</EmptyRow>
                : ROWS.map(([tokens, description]) => (
                  <tr key={tokens[0]}>
                    <td>{tokens.map((token, index) => <Fragment key={token}>{index > 0 && ' / '}<code>{token}</code></Fragment>)}</td>
                    <td>{description}</td>
                    {roles.map(role => roleGrants(role, tokens[0])
                      ? <td key={role.id} style={{ textAlign: 'center', color: 'var(--color-success)', fontWeight: 'bold' }} aria-label="Có quyền">✓</td>
                      : <td key={role.id} style={{ textAlign: 'center', color: 'var(--color-danger)' }} aria-label="Không có quyền">✗</td>)}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function OrganizationAdminPermissions() {
  return <OrgAdminLayout active="permissions">{slug => <Matrix slug={slug} />}</OrgAdminLayout>;
}

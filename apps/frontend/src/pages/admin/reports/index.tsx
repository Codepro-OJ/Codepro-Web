import { AdminLayout } from '@/components/AdminLayout';
import type { AdminContest } from '@/features/admin-system/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Bot Chống Gian Lận | CodeProOJ Admin',
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/admin/dashboard.css',
    '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

function ContestRows() {
  const { data, error } = useApi<{ data: AdminContest[] }>('/api/v1/contest-admin/contests');
  const contests = data?.data;
  const message = error ? `Không tải được kỳ thi: ${error.message}` : !contests ? 'Đang tải...' : !contests.length ? 'Chưa có kỳ thi được phân quyền.' : '';
  return (
    <div className="panel-box">
      <div className="panel-hdr">
        <h3>Các kỳ thi có thể quản trị</h3>
        <span className="badge-v bv-other">{error ? 'Lỗi tải dữ liệu' : contests ? `${contests.length} kỳ thi` : 'Đang tải...'}</span>
      </div>
      <div className="panel-bdy" style={{ padding: 0 }}>
        <table className="admin-tbl">
          <thead><tr><th>Mã kỳ thi</th><th>Tên kỳ thi</th><th>Trạng thái</th><th>Bài nộp</th><th>Chống gian lận</th></tr></thead>
          <tbody>
            {message ? <tr><td colSpan={5} role={error ? 'alert' : undefined}>{message}</td></tr> : contests!.map(contest => (
              <tr key={contest.key}>
                <td translate="no">{contest.key}</td>
                <td translate="no">{contest.name}</td>
                <td>{contest.status}</td>
                <td>{contest.submissions_count}</td>
                <td><a href={`/admin/contests/${encodeURIComponent(contest.key)}/anti-cheat`} className="btn-act">Mở hồ sơ</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AntiCheatContests() {
  return (
    <AdminLayout active="/admin/anti-cheat">
      <div className="admin-topbar">
        <div className="topbar-title">
          <h1>Bot chống gian lận kỳ thi</h1>
          <p>Chọn kỳ thi để xem lượt quét, bằng chứng mã nguồn và hồ sơ đang chờ duyệt.</p>
        </div>
        <div className="topbar-actions"><a className="btn-top btn-top-primary" href="/admin/contests">Danh sách kỳ thi</a></div>
      </div>
      <ContestRows />
    </AdminLayout>
  );
}

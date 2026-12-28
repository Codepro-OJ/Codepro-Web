import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { isWorkerUp, type JudgeWorker } from '@/features/admin-system/model';
import { useSystem } from '@/features/admin-system/useSystem';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Tình Trạng Toàn Hệ Thống (System Status) | CodeProOJ Admin',
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/admin/dashboard.css',
    '/frontend/css/pages/admin-system-status.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

interface Metrics {
  os: string;
  python_version: string;
  db_file: string;
  db_size_mb: number;
  counts: Record<string, number>;
}

const LABELS: Record<string, string> = {
  problems: 'Kho bài tập', submissions: 'Tổng bài nộp', users: 'Tài khoản người dùng', profiles: 'Hồ sơ cá nhân',
  contests: 'Kỳ thi thi đấu', blog_posts: 'Bài viết kỹ thuật', comments: 'Bình luận thảo luận', clarifications: 'Câu hỏi làm rõ đề',
};
const MODES: Record<string, string> = { normal: 'TIÊU CHUẨN', high: 'CẢNH GIÁC CAO', under_attack: 'UNDER ATTACK' };

function Status() {
  const metrics = useApi<{ data: Metrics }>('/api/v2/admin/system/metrics');
  const workers = useApi<{ workers: JudgeWorker[] }>('/api/v1/admin/judge/workers');
  const waf = useApi<{ data: { mode: string } }>('/api/v2/admin/security/stats');
  const { busy, run } = useSystem();
  const [vacuuming, setVacuuming] = useState(false);
  const data = metrics.data?.data;
  const online = workers.data?.workers.filter(isWorkerUp).length ?? 0;

  async function vacuum() {
    if (!confirm(t('Chạy lệnh SQLite VACUUM để tối ưu dung lượng? Thao tác có thể mất vài giây.'))) return;
    setVacuuming(true);
    try {
      const result = await api<{ data: { message: string } }>('/api/v2/admin/system/metrics', { method: 'POST', body: { action: 'vacuum' } });
      alert(result.data.message);
      void metrics.reload();
    } catch (error) {
      alert(`${t('Lỗi')}: ${(error as Error).message}`);
    } finally {
      setVacuuming(false);
    }
  }

  function refresh() {
    void metrics.reload();
    void workers.reload();
    void waf.reload();
  }

  return (
    <>
      <div className="admin-topbar">
        <div className="topbar-title">
          <h1>Tình Trạng Máy Chủ &amp; Cơ Sở Dữ Liệu</h1>
          <p>Báo cáo thông số môi trường, dung lượng cơ sở dữ liệu SQLite và tình trạng kết nối dịch vụ.</p>
        </div>
        <div className="topbar-actions">
          <button type="button" className="btn-top btn-top-secondary" onClick={refresh} disabled={metrics.loading}>Làm mới dữ liệu</button>
        </div>
      </div>
      {metrics.error && <p role="alert" style={{ color: 'var(--color-danger)' }}>{`⚠ ${metrics.error.message}`}</p>}

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="sc-hdr"><span>Hệ Điều Hành &amp; Nền Tảng</span><span>💻</span></div>
          <div className="sc-val" style={{ fontSize: '1.4rem', marginTop: '0.75rem' }}>{data?.os || '—'}</div>
          <div className="sc-sub">{data ? `Python ${data.python_version}` : '—'}</div>
        </div>
        <div className="metric-card">
          <div className="sc-hdr"><span>Cơ Sở Dữ Liệu Chính</span><span>🗄️</span></div>
          <div className="sc-val" style={{ fontSize: '1.8rem', marginTop: '0.75rem' }}>{data ? `${data.db_size_mb} MB` : '... MB'}</div>
          <div className="sc-sub">File: <code translate="no">{data ? `database/${data.db_file}` : '—'}</code></div>
        </div>
        <div className="metric-card">
          <div className="sc-hdr"><span>Cụm Máy Chấm (Judge Cluster)</span><Icon name="judge" /></div>
          <div className="sc-val" style={{ fontSize: '1.5rem', color: workers.error ? 'var(--color-danger)' : 'var(--color-success)', marginTop: '0.75rem' }}>
            {workers.error ? 'PORT 9999 OFFLINE' : workers.data ? 'PORT 9999 ONLINE' : 'ĐANG KIỂM TRA'}
          </div>
          <div className="sc-sub">{workers.error ? workers.error.message : workers.data ? `${online}/${workers.data.workers.length} Worker Nodes` : '—'}</div>
        </div>
        <div className="metric-card">
          <div className="sc-hdr"><span>Bảo Vệ WAF &amp; Anti-DDoS</span><Icon name="shield" /></div>
          <div className="sc-val" style={{ fontSize: '1.5rem', color: waf.error ? 'var(--color-danger)' : 'var(--color-primary)', marginTop: '0.75rem' }}>
            {waf.error ? 'KHÔNG ĐỌC ĐƯỢC' : waf.data ? `WAF: ${MODES[waf.data.data.mode] || waf.data.data.mode}` : '—'}
          </div>
          <div className="sc-sub">Chống Flood, Bot &amp; IP Spoofing</div>
        </div>
      </div>

      <div className="panel-box" style={{ marginBottom: '1.75rem' }}>
        <div className="panel-hdr"><h3><Icon name="chart" /> Thống Kê Số Bản Ghi Cơ Sở Dữ Liệu (Table Statistics)</h3></div>
        <div className="panel-bdy">
          <div className="table-stat-grid">
            {data ? Object.entries(data.counts).map(([key, count]) => (
              <div key={key} className="table-stat-box">
                <div className="table-stat-lbl">{LABELS[key] || key}</div>
                <div className="table-stat-val">{count.toLocaleString('vi-VN')}</div>
              </div>
            )) : <p role="status" style={{ color: 'var(--color-text-muted)' }}>{metrics.error ? 'Không tải được thống kê.' : 'Đang tải...'}</p>}
          </div>
        </div>
      </div>

      <div className="panel-box">
        <div className="panel-hdr"><h3>Công Cụ Bảo Trì Cơ Sở Dữ Liệu &amp; Bộ Nhớ</h3></div>
        <div className="panel-bdy">
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 260, background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: 10, border: '1px solid var(--color-border-subtle)' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--color-text)' }}>Tối ưu hóa SQLite (VACUUM)</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Dọn dẹp các phân mảnh, giải phóng dung lượng đĩa trống sau khi xóa dữ liệu test case hoặc bài nộp cũ.</p>
              <button type="button" className="btn-top btn-top-primary" onClick={vacuum} disabled={vacuuming}><Icon name="bolt" /> {vacuuming ? 'Đang chạy...' : 'Thực hiện VACUUM'}</button>
            </div>
            <div style={{ flex: 1, minWidth: 260, background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: 10, border: '1px solid var(--color-border-subtle)' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--color-text)' }}>Dọn sạch Bộ nhớ đệm (Flush Cache)</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Xóa sạch bộ nhớ đệm bảng xếp hạng, đề bài và dữ liệu tạm thời để đồng bộ hóa ngay lập tức.</p>
              <button type="button" className="btn-top btn-top-secondary" disabled={busy !== null} onClick={() => run({ action: 'flush_cache' }, 'Dọn dẹp sạch toàn bộ cache hệ thống?')}>
                {busy === 'flush_cache' ? '⏳ Đang dọn...' : 'Xóa toàn bộ Cache'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function SystemStatus() {
  return <AdminLayout active="/admin/settings"><Status /></AdminLayout>;
}

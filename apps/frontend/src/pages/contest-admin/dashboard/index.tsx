import type { ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { ContestAdminLayout } from '@/features/contest-admin/ContestAdminLayout';
import { CA_CSS, adminHref, caApi, notifyContestChanged, useAction, type ContestStatus, type Envelope } from '@/features/contest-admin/model';
import { type ContestProblem } from '@/features/contest-admin/types';
import { ErrorText, MessageRow } from '@/features/contest-admin/ui';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bảng Điều Khiển Kỳ Thi | Contest Admin', css: CA_CSS };

interface Dashboard {
  contest: { status: ContestStatus; hide_scoreboard: boolean; time_remaining_seconds: number };
  stats: {
    participants_count: number; problems_count: number; submissions_count: number; ac_count: number; ac_rate: number;
    judge_queue: number; judge_status: 'ONLINE' | 'OFFLINE'; errors_count: number;
  };
}

const pad = (value: number) => String(value).padStart(2, '0');
function remaining(contest: Dashboard['contest']) {
  const seconds = contest.time_remaining_seconds;
  if (seconds > 0) return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
  return contest.status === 'FINISHED' ? 'Đã kết thúc' : 'Chưa bắt đầu';
}

function Stat({ icon, label, value, desc, color }: { icon: string; label: string; value: ReactNode; desc: ReactNode; color?: string }) {
  return (
    <div className="ca-stat-card">
      <div className="ca-stat-label"><Icon name={icon} /> {label}</div>
      <div className="ca-stat-value" style={color ? { color } : undefined}>{value}</div>
      <div className="ca-stat-desc">{desc}</div>
    </div>
  );
}

function Row({ label, children, last }: { label: string; children: ReactNode; last?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '.5rem 0', borderBottom: last ? undefined : '1px solid var(--color-border-subtle)' }}>
      <span style={{ color: 'var(--color-text-muted)' }}>{label}</span>
      {children}
    </div>
  );
}

function DashboardContent({ contestKey }: { contestKey: string }) {
  const dashboard = useApi<Envelope<Dashboard>>(caApi(contestKey, '/dashboard'));
  const problems = useApi<Envelope<ContestProblem[]>>(caApi(contestKey, '/problems'));
  const { busy, run } = useAction();
  const data = dashboard.data?.data;
  const stats = data?.stats;
  const frozen = Boolean(data?.contest.hide_scoreboard);
  const online = stats?.judge_status === 'ONLINE';
  const reload = () => { void dashboard.reload(); void problems.reload(); notifyContestChanged(); };

  async function toggleFreeze() {
    const text = frozen ? 'mở khóa bảng điểm công khai' : 'đóng băng bảng điểm (thí sinh không thấy điểm mới)';
    if (!confirm(t(`Bạn có chắc chắn muốn ${text}?`))) return;
    await run('freeze', () => api(caApi(contestKey, '/freeze'), { method: 'POST', body: { action: frozen ? 'unfreeze' : 'freeze' } }));
    reload();
  }

  async function rejudgeAll() {
    if (!confirm(t(`CẢNH BÁO: Bạn có chắc chắn muốn chấm lại TOÀN BỘ bài nộp của kỳ thi ${contestKey}? Quá trình này sẽ đẩy toàn bộ bài vào hàng đợi máy chấm.`))) return;
    await run('rejudge', () => api(caApi(contestKey, '/rejudge'), { method: 'POST', body: {} }));
    reload();
  }

  const value = (render: (s: Dashboard['stats']) => ReactNode) => (stats ? render(stats) : '—');

  return (
    <>
      {dashboard.error && <div className="ca-panel" role="alert"><div className="ca-panel-body" style={{ color: 'var(--color-danger)' }}><ErrorText error={dashboard.error} /></div></div>}
      <div className="ca-stat-grid">
        <Stat icon="users" label="Thí Sinh (Users)" value={value(s => s.participants_count.toLocaleString())} desc="Đã tham gia dự thi" />
        <Stat icon="edit" label="Bài Tập" value={value(s => s.problems_count)} desc="Tổng số đề bài thi" />
        <Stat icon="document" label="Bài Nộp (Submit)" value={value(s => s.submissions_count.toLocaleString())} desc={value(s => `AC: ${s.ac_count} (${s.ac_rate}%)`)} />
        <Stat icon="judge" label="Hàng Đợi (Queue)" value={value(s => s.judge_queue)} desc={value(s => `Máy chấm: ${s.judge_status}`)} color="var(--color-primary)" />
      </div>

      <div className="ca-panel" style={{ marginBottom: '1.5rem' }}>
        <div className="ca-panel-header">
          <h3 className="ca-panel-title">Thao Tác Nhanh Trong Kỳ Thi</h3>
          <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
            <button type="button" onClick={toggleFreeze} disabled={!data || busy !== null} className={`ca-btn ${frozen ? 'ca-btn-success' : 'ca-btn-freeze'}`}>
              {frozen ? 'Mở khóa bảng điểm (Unfreeze)' : 'Đóng băng bảng điểm (Freeze)'}
            </button>
            <button type="button" onClick={rejudgeAll} disabled={busy !== null} className="ca-btn ca-btn-danger">
              {busy === 'rejudge' ? 'Đang gửi...' : 'Chấm lại toàn bộ (Rejudge)'}
            </button>
            <a href={caApi(contestKey, '/ranking?export=csv')} target="_blank" rel="noopener" className="ca-btn ca-btn-secondary">Xuất kết quả (CSV)</a>
          </div>
        </div>
      </div>

      <div className="ca-grid-2">
        <div className="ca-panel">
          <div className="ca-panel-header">
            <h3 className="ca-panel-title">Cụm Máy Chấm &amp; Hệ Thống (Jury)</h3>
            {stats && <span className={`ca-badge ${online ? 'ca-badge-running' : 'ca-badge-finished'}`}>{online ? 'HEALTHY' : 'UNAVAILABLE'}</span>}
          </div>
          <div className="ca-panel-body">
            <Row label="Trạng thái Judge Server"><strong style={{ color: online ? 'var(--color-success)' : 'var(--color-danger)' }}>{value(s => s.judge_status)}</strong></Row>
            <Row label="Hàng đợi chờ chấm"><strong style={{ color: 'var(--color-primary)' }}>{value(s => `${s.judge_queue} jobs`)}</strong></Row>
            <Row label="Lỗi hệ thống (Errors/IE)"><strong style={{ color: 'var(--color-text)' }}>{value(s => s.errors_count)}</strong></Row>
            <Row label="Thời gian còn lại" last><strong style={{ color: 'var(--color-warning)', fontFamily: 'monospace' }}>{data ? remaining(data.contest) : '--:--:--'}</strong></Row>
          </div>
        </div>

        <div className="ca-panel">
          <div className="ca-panel-header">
            <h3 className="ca-panel-title">Đề Bài Thi (Problems Matrix)</h3>
            <a href={adminHref(contestKey, 'problems')} className="ca-btn ca-btn-secondary" style={{ fontSize: '.78rem', padding: '.25rem .65rem' }}>Quản lý đề →</a>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="ca-table">
              <thead>
                <tr><th>Mã</th><th>Tên bài</th><th style={{ textAlign: 'center' }}>Điểm</th><th style={{ textAlign: 'center' }}>Đã giải</th></tr>
              </thead>
              <tbody>
                {!problems.data ? <MessageRow cols={4} padding="1.5rem" error={problems.error}>Đang tải danh sách bài...</MessageRow>
                  : !problems.data.data.length ? <MessageRow cols={4} padding="1.5rem">Chưa gán bài tập nào.</MessageRow>
                    : problems.data.data.map(problem => (
                      <tr key={problem.id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--color-primary)' }}>{problem.prefix}</td>
                        <td><strong style={{ color: 'var(--color-text)' }} translate="no">{problem.name}</strong> <span style={{ fontSize: '.72rem', color: 'var(--color-text-muted)' }} translate="no">({problem.code})</span></td>
                        <td style={{ textAlign: 'center', fontWeight: 700 }}>{problem.points}</td>
                        <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--color-success)' }}>{problem.solved_count}</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

export default function ContestDashboard() {
  return (
    <ContestAdminLayout active="dashboard" title="Bảng Điều Khiển Kỳ Thi" subtitle={key => `Quản lý vận hành kỳ thi ${key}`}>
      {key => <DashboardContent contestKey={key} />}
    </ContestAdminLayout>
  );
}

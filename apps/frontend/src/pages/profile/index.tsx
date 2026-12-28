import { Icon } from '@/components/Icon';
import { ProfileLayout } from '@/features/profile/ProfileLayout';
import { SubmissionRows } from '@/features/profile/SubmissionRows';
import { profileCss, rankColor, type Overview } from '@/features/profile/model';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Hồ sơ người dùng | CodeProOJ', css: profileCss() };

const VERDICTS = [
  { key: 'accepted_submissions', label: 'AC', bar: '#10b981', text: 'var(--color-success)' },
  { key: 'wrong_answers', label: 'WA', bar: '#ef4444', text: 'var(--color-danger)' },
  { key: 'time_limit_exceeded', label: 'TLE', bar: '#f59e0b', text: 'var(--color-warning)' },
  { key: 'runtime_errors', label: 'RTE', bar: '#f97316', text: 'var(--color-warning)' },
  { key: 'compilation_errors', label: 'CE', bar: '#64748b', text: 'var(--color-text-secondary)' },
] as const;

function Overview({ data, username }: { data: Overview; username: string }) {
  const s = data.statistics;
  const rating = s.contests > 0 && s.rating !== undefined ? s.rating : Number(data.profile.rating) || 0;
  const total = s.total_submissions || 0;
  return (
    <>
      <div className="profile-card">
        <h3 className="profile-card-title"><Icon name="chart" /> Thống kê giải bài</h3>
        <div className="stats-grid">
          <div className="stat-box"><div className="num" style={{ color: 'var(--color-success)' }}>{s.solved_problems ?? 0}</div><div className="desc">Solved (Đã giải)</div></div>
          <div className="stat-box"><div className="num" style={{ color: 'var(--color-primary)' }}>{s.attempted_problems ?? 0}</div><div className="desc">Attempt (Đã thử)</div></div>
          <div className="stat-box"><div className="num" style={{ color: 'var(--color-warning)' }}>{s.contests ?? 0}</div><div className="desc">Contests (Kỳ thi)</div></div>
          <div className="stat-box"><div className="num" style={{ color: rankColor(data.profile.rank, rating) }}>{rating}</div><div className="desc">Rating hiện tại</div></div>
        </div>
        <div style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
            <span>Phân bố kết quả bài nộp</span>
            <span>{`${total} bài nộp`}</span>
          </div>
          <div className="verdict-bar-wrap" role="img" aria-label="Phân bố kết quả bài nộp">
            {VERDICTS.map(v => <div key={v.key} className="verdict-seg" style={{ background: v.bar, width: total > 0 ? `${((s[v.key] || 0) / total) * 100}%` : '0%' }} />)}
          </div>
          <div className="verdict-legend">
            {VERDICTS.map(v => (
              <div key={v.key} className="legend-item">
                <span className="legend-dot" style={{ background: v.bar }} /> {`${v.label}:`} <strong style={{ color: v.text, marginLeft: 3 }}>{s[v.key] || 0}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="profile-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 className="profile-card-title" style={{ margin: 0 }}><Icon name="document" /> Bài nộp gần đây</h3>
          <a href={`/profile/${encodeURIComponent(username)}/submissions`} style={{ color: 'var(--color-primary)', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 600 }}>Xem tất cả →</a>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="profile-table">
            <thead>
              <tr>
                <th style={{ width: 80 }}>Mã</th><th>Bài tập</th><th style={{ width: 110 }}>Ngôn ngữ</th>
                <th style={{ width: 100 }}>Kết quả</th><th style={{ width: 100 }}>Thời gian</th><th style={{ width: 140 }}>Thời điểm</th>
              </tr>
            </thead>
            <tbody>
              <SubmissionRows rows={data.recent_submissions} empty="Chưa có bài nộp nào." />
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default function ProfileOverviewPage() {
  return (
    <ProfileLayout tab="overview" title={name => `${name} | CodeProOJ Profile`}>
      {(data, username) => <Overview data={data} username={username} />}
    </ProfileLayout>
  );
}

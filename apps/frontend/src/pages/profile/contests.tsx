import { Icon } from '@/components/Icon';
import { ProfileLayout } from '@/features/profile/ProfileLayout';
import { profileCss } from '@/features/profile/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Lịch sử kỳ thi | CodeProOJ', css: profileCss() };

interface ContestRow {
  contest_id: string;
  contest_name: string;
  /** A number, or "—" when no rating record exists. */
  rank: number | string;
  score: number;
  /** "+12", "-5" or "0". */
  rating_change: string;
  start_time: string;
}

const cell = (style: object) => ({ textAlign: 'center', ...style }) as const;

function Contests({ username }: { username: string }) {
  const { data, error } = useApi<{ results: ContestRow[] }>(`/api/v1/users/${encodeURIComponent(username)}/contests`, ['contests']);
  const list = data?.results;
  const message = error ? `Lỗi tải lịch sử thi: ${error.message}` : !list ? 'Đang tải lịch sử thi đấu...'
    : !list.length ? 'Thành viên này chưa tham gia cuộc thi nào.' : '';
  return (
    <div className="profile-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h3 className="profile-card-title" style={{ margin: 0 }}><Icon name="trophy" /> Lịch sử tham gia kỳ thi (Contest History)</h3>
        {list && <span style={{ fontSize: '0.85rem', color: 'var(--color-warning)', fontWeight: 700 }}>{`Đã tham gia: ${list.length} cuộc thi`}</span>}
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="profile-table">
          <thead>
            <tr>
              <th style={{ width: 50, textAlign: 'center' }}>#</th><th>Tên cuộc thi</th>
              <th style={{ width: 120, textAlign: 'center' }}>Thứ hạng</th><th style={{ width: 120, textAlign: 'center' }}>Điểm số</th>
              <th style={{ width: 140, textAlign: 'center' }}>Biến động Rating</th><th style={{ width: 180 }}>Thời gian thi</th>
            </tr>
          </thead>
          <tbody>
            {message ? <tr><td colSpan={6} style={{ textAlign: 'center', color: error ? 'var(--color-danger)' : 'var(--color-text-muted)', padding: '2.5rem' }}>{message}</td></tr>
              : list!.map((contest, index) => {
                const change = String(contest.rating_change || '0');
                const color = change.startsWith('+') ? 'var(--color-success)' : change.startsWith('-') ? 'var(--color-danger)' : 'var(--color-text-muted)';
                return (
                  <tr key={`${contest.contest_id}-${index}`}>
                    <td style={cell({ color: 'var(--color-text-muted)' })}>{index + 1}</td>
                    <td><a href={`/contests/${encodeURIComponent(contest.contest_id)}`} style={{ color: 'var(--color-text)', fontWeight: 700, textDecoration: 'none' }} translate="no">{contest.contest_name}</a></td>
                    <td style={cell({ fontWeight: 700, color: 'var(--color-warning)' })}>{typeof contest.rank === 'number' ? `#${contest.rank}` : '—'}</td>
                    <td style={cell({ fontWeight: 700, color: 'var(--color-success)' })}>{contest.score}</td>
                    <td style={cell({ fontWeight: 800, color, fontFamily: 'monospace', fontSize: '0.95rem' })}>{change}</td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{contest.start_time || '—'}</td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ProfileContestsPage() {
  return (
    <ProfileLayout tab="contests" title={name => `Kỳ thi - ${name}`}>
      {(_, username) => <Contests username={username} />}
    </ProfileLayout>
  );
}

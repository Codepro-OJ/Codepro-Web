import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { contestCss } from '@/features/contest/model';
import { useApi } from '@/lib/api';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';
import { getTier } from '@/lib/rating';

export const meta: PageMeta = {
  title: 'Bảng xếp hạng Kỳ thi | Coding Platform',
  css: contestCss().filter(href => !href.endsWith('contest-flow.css')),
};

/** /api/v2/contest/<key>/scoreboard. While frozen for this viewer, rank/score/penalty are null. */
interface Standing { rank: number | null; user: string; rating: number; score: number | null; penalty: number | null }
interface Scoreboard { data: { name: string; frozen: boolean; standings: Standing[] } }

const REFRESH_MS = 15000;

export default function ContestScoreboard() {
  const [contestKey] = useState(() => query('contest') || 'weekly-01');
  const { data, error, loading, reload } = useApi<Scoreboard>(`/api/v2/contest/${encodeURIComponent(contestKey)}/scoreboard`, ['submissions']);
  const standings = data?.data.standings || [];
  const body = useRef<HTMLTableSectionElement>(null);
  const ranks = useRef(new Map<string, number | null>());
  const tops = useRef(new Map<string, number>());
  const [changed, setChanged] = useState<Record<string, 'up' | 'down'>>({});

  useEffect(() => {
    const timer = setInterval(() => { if (!document.hidden) void reload(); }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  // A row whose rank moved keeps its highlight until the visitor points at or focuses it.
  useEffect(() => {
    const moves: Record<string, 'up' | 'down'> = {};
    standings.forEach(row => {
      const before = ranks.current.get(row.user);
      if (before != null && row.rank != null && before !== row.rank) moves[row.user] = row.rank < before ? 'up' : 'down';
      ranks.current.set(row.user, row.rank);
    });
    if (Object.keys(moves).length) setChanged(previous => ({ ...previous, ...moves }));
  }, [data]);

  // FLIP: slide rows from where they were drawn last time.
  useLayoutEffect(() => {
    const rows = [...(body.current?.querySelectorAll<HTMLTableRowElement>('tr[data-user]') || [])];
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    rows.forEach(row => {
      const top = row.getBoundingClientRect().top;
      const from = tops.current.get(row.dataset.user!);
      if (animate && from !== undefined && from !== top) {
        row.animate([{ transform: `translateY(${from - top}px)` }, { transform: 'translateY(0)' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
      tops.current.set(row.dataset.user!, top);
    });
  }, [data]);

  const notice = (user: string) => setChanged(previous => {
    if (!previous[user]) return previous;
    const { [user]: _, ...rest } = previous;
    return rest;
  });

  let message = '';
  if (error) message = `Không thể tải bảng điểm cho kỳ thi ${contestKey}: ${error.message}`;
  else if (loading && !data) message = 'Đang tải bảng điểm...';
  else if (!standings.length) message = 'Chưa có thí sinh nào tham gia kỳ thi này.';

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1>Bảng điểm Trực tiếp: <span style={{ color: 'var(--color-primary)' }} translate="no">{data?.data.name || (error ? contestKey : 'Đang tải...')}</span></h1>
            <p style={{ color: 'var(--color-text-muted)' }}>
              Bảng xếp hạng thời gian thực theo chuẩn ICPC & Olympic Tin học.
              {data?.data.frozen && ' Bảng điểm đang được đóng băng: thứ hạng và điểm số sẽ công bố sau khi kỳ thi kết thúc.'}
            </p>
          </div>
          <div><a href="/contests" className="btn btn-secondary">← Danh sách Cuộc thi</a></div>
        </div>

        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 80, textAlign: 'center' }}>Hạng</th><th>Thí sinh</th>
                <th style={{ width: 120 }}>Tổng điểm</th><th style={{ width: 140 }}>Penalty</th><th style={{ width: 120 }}>Trạng thái</th>
              </tr>
            </thead>
            <tbody ref={body}>
              {message && <tr><td colSpan={5} className={`scoreboard-message${error ? ' is-error' : ''}`} role={error ? 'alert' : 'status'}>{message}</td></tr>}
              {!message && standings.map(row => (
                <tr key={row.user} data-user={row.user} tabIndex={0} className={changed[row.user] ? 'rank-changed' : undefined} data-change={changed[row.user]}
                  aria-label={changed[row.user] ? `${row.user}: hạng ${row.rank}` : undefined}
                  onPointerEnter={() => notice(row.user)} onFocus={() => notice(row.user)} onClick={() => notice(row.user)}>
                  <td className={`rank-cell${row.rank && row.rank <= 3 ? ` rank-top rank-${row.rank}` : ''}`}>{row.rank ?? '—'}</td>
                  <td><a className={`user-link ${getTier(row.rating).className}`} href={`/profile/${encodeURIComponent(row.user)}`} translate="no">{row.user}</a></td>
                  <td className="score-cell">{row.score ?? '—'}</td>
                  <td className="penalty-cell">{row.penalty == null ? '—' : `${row.penalty} phút`}</td>
                  <td><span className="badge badge-ac">Tham gia</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </>
  );
}

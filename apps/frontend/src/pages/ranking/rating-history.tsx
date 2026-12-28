import { useState } from 'react';
import { MessageRow, RANKING_CSS_LATE_NAV, RankingLayout } from '@/features/ranking/RankingLayout';
import { useApi } from '@/lib/api';
import { getUsername } from '@/lib/auth';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';
import { getTier } from '@/lib/rating';

export const meta: PageMeta = { title: 'Lịch sử Rating - CodeProOJ / Codeforces', bodyClass: 'ranking-page', css: RANKING_CSS_LATE_NAV };

interface HistoryItem { contest_name: string; old_rating: number; new_rating: number; rating_change: number; rank: number; performance: number | null; date: string }
interface RatingProfile { username: string; rating: number; max_rating: number; tier: string; contests_participated: number; history: HistoryItem[] }

function Chart({ history }: { history: HistoryItem[] }) {
  if (!history.length) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 200, color: 'var(--color-text-muted)', gap: '0.5rem' }}>
        <span style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--color-text-dim)', fontFamily: 'monospace' }}>0</span>
        <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>Chưa có dữ liệu biến động Rating</span>
        <span style={{ color: 'var(--color-text-dim)', fontSize: '0.85rem' }}>Rating ban đầu là 0 (Unrated). Biểu đồ sẽ xuất hiện sau kỳ thi có tính rate đầu tiên.</span>
      </div>
    );
  }
  const width = 800, height = 240, pad = 40;
  const ratings = history.map(item => Number(item.new_rating) || 0);
  const min = Math.max(0, Math.min(...ratings) - 150);
  const max = Math.max(...ratings) + 150;
  const points = history.map((item, index) => ({
    x: history.length === 1 ? width / 2 : pad + (index / (history.length - 1)) * (width - 2 * pad),
    y: height - pad - ((ratings[index] - min) / (max - min)) * (height - 2 * pad),
    rating: ratings[index], contest: item.contest_name,
  }));
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg" style={{ overflow: 'visible' }} role="img" aria-label="Biểu đồ biến động rating">
      <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke="#334155" strokeDasharray="4" />
      <line x1={pad} y1={pad} x2={width - pad} y2={pad} stroke="#334155" strokeDasharray="4" />
      <polyline fill="none" stroke="var(--color-text-dim)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={points.map(point => `${point.x},${point.y}`).join(' ')} />
      {points.map((point, index) => (
        <g key={index}>
          <circle cx={point.x} cy={point.y} r="6" fill={getTier(point.rating).color} stroke="var(--color-surface)" strokeWidth="2"><title>{`${point.contest}: ${point.rating}`}</title></circle>
          <text x={point.x} y={point.y - 12} fill="var(--color-text)" fontSize="12" fontWeight="bold" textAnchor="middle">{point.rating}</text>
        </g>
      ))}
    </svg>
  );
}

/** ?user= picks the contestant; without it the signed-in user's history is shown. */
export default function RatingHistory() {
  const [input, setInput] = useState(() => query('user') || getUsername());
  const [user, setUser] = useState(input);
  const { data, error, loading } = useApi<RatingProfile>(user ? `/api/v1/rankings/history/${encodeURIComponent(user)}/` : null);

  const title = data ? `Lịch sử Rating: ${data.username} (${data.rating})` : 'Biểu đồ Lịch sử Rating';
  const subtitle = data ? `Danh hiệu: ${data.tier} | Kỷ lục Rating: ${data.max_rating} | Số kỳ thi: ${data.contests_participated}`
    : 'Theo dõi sự biến động rating qua từng kỳ thi competitive programming.';

  return (
    <RankingLayout page="rating-history" icon="chart-line-up" title={title} subtitle={subtitle}>
      <div className="ranking-card rating-chart-card">
        <h3 style={{ marginTop: 0, color: 'var(--color-text-muted)', fontSize: 14, textTransform: 'uppercase' }}><i className="fi fi-rr-stats" aria-hidden="true" /> Biểu đồ Biến động Rating</h3>
        <div style={{ width: '100%', minHeight: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {data && <Chart history={data.history} />}
        </div>
      </div>

      <main className="ranking-card">
        <form className="ranking-controls" onSubmit={event => { event.preventDefault(); setUser(input.trim()); }}>
          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            <i className="fi fi-rr-user" aria-hidden="true" style={{ position: 'absolute', left: 12, color: 'var(--color-text-muted)' }} />
            <input type="text" className="ranking-input" style={{ paddingLeft: 36 }} aria-label="Tên tài khoản" placeholder="Tên tài khoản" translate="no"
              value={input} onChange={event => setInput(event.target.value)} />
          </div>
          <button type="submit" className="ranking-btn" disabled={loading || !input.trim()}><i className="fi fi-rr-search" aria-hidden="true" /> Xem lịch sử</button>
        </form>
        <div className="table-wrapper">
          <table className="ranking-table">
            <thead>
              <tr>
                <th style={{ width: 70 }}>#</th><th>Kỳ thi</th><th style={{ width: 120 }}>Hạng</th><th style={{ width: 130 }}>Rating cũ</th>
                <th style={{ width: 130 }}>Rating mới</th><th style={{ width: 120 }}>Thay đổi (Δ)</th><th style={{ width: 130 }}>Performance</th><th>Thời gian</th>
              </tr>
            </thead>
            <tbody>
              {!user ? <MessageRow span={8}>Nhập tên tài khoản để xem lịch sử rating.</MessageRow>
                : error ? <MessageRow span={8} error>{error.status === 404 ? `Không tìm thấy thí sinh "${user}".` : `Lỗi: ${error.message}`}</MessageRow>
                  : !data ? <MessageRow span={8}>Đang tải lịch sử...</MessageRow>
                    : !data.history.length ? <MessageRow span={8}>Thí sinh này chưa tham gia kỳ thi tính rating nào.</MessageRow>
                      : data.history.map((item, index) => (
                        <tr key={index}>
                          <td>{index + 1}</td>
                          <td><strong>{item.contest_name}</strong></td>
                          <td><span className="rank-badge standard">{item.rank}</span></td>
                          <td style={{ color: 'var(--color-text-muted)' }}>{item.old_rating}</td>
                          <td><strong className={getTier(item.new_rating).className}>{item.new_rating}</strong></td>
                          <td><span className={item.rating_change > 0 ? 'rating-up' : item.rating_change < 0 ? 'rating-down' : 'rating-neutral'} style={{ fontWeight: 700 }}>
                            {`${item.rating_change > 0 ? '+' : ''}${item.rating_change}`}
                          </span></td>
                          <td style={{ color: 'var(--color-primary)' }}><strong>{item.performance || '-'}</strong></td>
                          <td style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>{item.date}</td>
                        </tr>
                      ))}
            </tbody>
          </table>
        </div>
      </main>
    </RankingLayout>
  );
}

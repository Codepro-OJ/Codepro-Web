import { Icon } from '@/components/Icon';
import { ProfileLayout } from '@/features/profile/ProfileLayout';
import { profileCss, type Overview } from '@/features/profile/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';
import { getTier, tierRange, TIERS } from '@/lib/rating';

export const meta: PageMeta = { title: 'Biểu đồ Rating | CodeProOJ', css: profileCss({ css: 'profile-rating', afterTheme: true }) };

interface HistoryPoint { contest_id: string; contest_name: string; old_rating: number; new_rating: number; change: number; rank: number | null; date: string }

/** Bands of the chart; the top tier has no upper bound. */
const BANDS = TIERS.map((tier, i) => ({ ...tier, max: i ? TIERS[i - 1].min : Infinity }));
const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`);

function Chart({ history }: { history: HistoryPoint[] }) {
  const ratings = history.map(item => item.new_rating);
  const minR = Math.max(900, Math.floor((Math.min(...ratings) - 150) / 300) * 300);
  const maxR = Math.max(minR + 600, Math.ceil((Math.max(...ratings) + 200) / 300) * 300);
  const range = maxR - minR || 1;
  const [w, h, left, right, top, bottom] = [900, 340, 65, 140, 30, 40];
  const chartW = w - left - right;
  const chartH = h - top - bottom;
  const y = (rating: number) => top + chartH - ((rating - minR) / range) * chartH;
  const x = (i: number) => left + (ratings.length === 1 ? chartW / 2 : (i / (ratings.length - 1)) * chartW);
  const points = ratings.map((rating, i) => ({ x: x(i), y: y(rating), rating, tier: getTier(rating), item: history[i] }));

  return (
    <div style={{ width: '100%', overflowX: 'auto', padding: '0.5rem 0' }}>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', minWidth: 650, maxHeight: 360, overflow: 'visible' }} role="img" aria-label="Biểu đồ lịch sử rating">
        <defs>
          {points.slice(1).map((point, i) => (
            <linearGradient key={i} id={`seg_grad_${i + 1}`} x1={points[i].x} y1={points[i].y} x2={point.x} y2={point.y} gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={points[i].tier.color} />
              <stop offset="100%" stopColor={point.tier.color} />
            </linearGradient>
          ))}
        </defs>
        {BANDS.map(tier => {
          const topValue = Math.min(maxR, tier.max);
          const bottomValue = Math.max(minR, tier.min);
          return topValue > bottomValue && <rect key={tier.name} x={left} y={y(topValue)} width={chartW} height={y(bottomValue) - y(topValue)} fill={tier.color} fillOpacity="0.1" />;
        })}
        <line x1={left} y1={top} x2={left} y2={top + chartH} stroke="#475569" strokeWidth="1.5" />
        <line x1={left} y1={top + chartH} x2={left + chartW} y2={top + chartH} stroke="#475569" strokeWidth="1.5" />
        {BANDS.filter(tier => tier.min >= minR && tier.min <= maxR && Math.min(maxR, tier.max) > Math.max(minR, tier.min)).map(tier => (
          <g key={tier.name}>
            <line x1={left} y1={y(tier.min)} x2={left + chartW} y2={y(tier.min)} stroke={tier.color} strokeOpacity="0.35" strokeDasharray="4,4" />
            <text x={left - 10} y={y(tier.min) + 4} fill="#94a3b8" fontSize="11" fontWeight="700" textAnchor="end" fontFamily="monospace">{tier.min}</text>
            <text x={left + chartW + 8} y={y(tier.min) + 4} fill={tier.color} fontSize="11" fontWeight="700">{tier.name}</text>
          </g>
        ))}
        {points.slice(1).map((point, i) => (
          <line key={i} x1={points[i].x} y1={points[i].y} x2={point.x} y2={point.y} stroke={`url(#seg_grad_${i + 1})`} strokeWidth="3.5" strokeLinecap="round" />
        ))}
        {points.map((point, i) => (
          <g key={i} className="chart-point" style={{ cursor: 'pointer' }}>
            {i === points.length - 1 && (
              <circle cx={point.x} cy={point.y} r="12" fill={point.tier.color} fillOpacity="0.25">
                <animate attributeName="r" values="8;13;8" dur="2s" repeatCount="indefinite" />
                <animate attributeName="fill-opacity" values="0.4;0.1;0.4" dur="2s" repeatCount="indefinite" />
              </circle>
            )}
            <circle cx={point.x} cy={point.y} r="5.5" fill={point.tier.color} stroke="#ffffff" strokeWidth="2.5">
              <title>{`${point.item.contest_name || 'Kỳ thi'}\nRank: #${point.item.rank || '—'}\nRating: ${point.rating} (${signed(point.item.change || 0)})\nNgày: ${point.item.date || '—'}`}</title>
            </circle>
            <text x={point.x} y={point.y - 12} fill={point.tier.color} fontSize="11" fontWeight="800" textAnchor="middle" fontFamily="monospace">{point.rating}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function Rating({ data, username }: { data: Overview; username: string }) {
  const r = data.rating;
  const { rating, max_rating: max, contest_count: contests } = r;
  const { name: rank, color } = getTier(rating);
  const history = useApi<{ history: HistoryPoint[] }>(`/api/v1/users/${encodeURIComponent(username)}/rating/history`);
  // Without a rated contest the account is Unrated, so any stored history is not shown.
  const points = contests === 0 || rating === 0 ? [] : history.data?.history;

  return (
    <>
      <div className="stats-grid">
        <div className="stat-box"><div className="num" style={{ color }}>{rating}</div><div className="desc">Rating hiện tại</div></div>
        <div className="stat-box"><div className="num" style={{ color: getTier(max).color }}>{max}</div><div className="desc">Rating cao nhất</div></div>
        <div className="stat-box"><div className="num" style={{ color, fontSize: '1.35rem' }}>{rank}</div><div className="desc">Cấp bậc Elo</div></div>
        <div className="stat-box"><div className="num" style={{ color: 'var(--color-accent)' }}>{contests}</div><div className="desc">Số kỳ thi tính rating</div></div>
      </div>
      <div className="profile-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: '0.75rem' }}>
          <h3 className="profile-card-title" style={{ margin: 0 }}>Biểu đồ lịch sử biến động Rating</h3>
        </div>
        <div className="rating-tier-legend">
          <span style={{ color: 'var(--color-text-muted)', fontWeight: 700, marginRight: 4 }}>Hệ thống màu:</span>
          {[...TIERS].reverse().map(tier => (
            <div key={tier.name} className="legend-tier-item"><span className="legend-tier-dot" style={{ background: tier.color }} /> <span style={{ color: tier.color }}>{`${tierRange(tier)} ${tier.name}`}</span></div>
          ))}
        </div>
        <div style={{ width: '100%', minHeight: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {history.error ? <div style={{ color: 'var(--color-danger)' }} role="alert">{`Không tải được lịch sử rating: ${history.error.message}`}</div>
            : !points ? <div style={{ color: 'var(--color-text-muted)' }}>Đang vẽ biểu đồ rating...</div>
              : points.length ? <Chart history={points} /> : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 240, color: 'var(--color-text-muted)', gap: '0.75rem', padding: '2rem' }}>
                  <div style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--color-text-dim)', fontFamily: 'monospace' }}>0</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>Chưa có dữ liệu đồ thị rating</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-text-dim)', maxWidth: 480, textAlign: 'center' }}>
                    Tài khoản hiện đang có Rating là <strong>0 (Unrated)</strong>. Đồ thị sẽ tự động kích hoạt và ghi nhận lịch sử sau khi bạn tham gia kỳ thi có tính rate đầu tiên.
                  </div>
                </div>
              )}
        </div>
      </div>
      <div className="profile-card">
        <h3 className="profile-card-title"><Icon name="document" /> Lịch sử chi tiết các mốc Rating</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="profile-table">
            <thead>
              <tr>
                <th style={{ width: 50, textAlign: 'center' }}>#</th><th>Kỳ thi / Sự kiện</th>
                <th style={{ width: 120, textAlign: 'center' }}>Rating cũ</th><th style={{ width: 120, textAlign: 'center' }}>Rating mới</th>
                <th style={{ width: 120, textAlign: 'center' }}>Thay đổi</th><th style={{ width: 100, textAlign: 'center' }}>Thứ hạng</th><th style={{ width: 140 }}>Ngày ghi nhận</th>
              </tr>
            </thead>
            <tbody>
              {!points?.length ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem' }}>
                  {!points ? 'Đang tải lịch sử...' : 'Chưa có lịch sử biến động rating (Rating hiện tại: 0 - Unrated).'}
                </td></tr>
              ) : points.map((item, i) => {
                const change = item.change || 0;
                return (
                  <tr key={`${item.contest_id}-${i}`}>
                    <td style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>{i + 1}</td>
                    <td style={{ fontWeight: 700, color: 'var(--color-text)' }} translate="no">{item.contest_name || 'Kỳ thi'}</td>
                    <td style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>{item.old_rating}</td>
                    <td style={{ textAlign: 'center', fontWeight: 800, color: getTier(item.new_rating).color, fontFamily: 'monospace' }}>{item.new_rating}</td>
                    <td style={{ textAlign: 'center', fontWeight: 800, color: change > 0 ? 'var(--color-success)' : change < 0 ? 'var(--color-danger)' : 'var(--color-text-muted)', fontFamily: 'monospace' }}>{signed(change)}</td>
                    <td style={{ textAlign: 'center', color: 'var(--color-warning)', fontWeight: 700 }}>{item.rank ? `#${item.rank}` : '—'}</td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{item.date || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default function ProfileRatingPage() {
  return (
    <ProfileLayout tab="rating" title={name => `Rating - ${name}`}>
      {(data, username) => <Rating data={data} username={username} />}
    </ProfileLayout>
  );
}

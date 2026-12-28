import { useState } from 'react';
import { MessageRow, Pagination, RANKING_CSS, RankBadge, RankingLayout, UserCell } from '@/features/ranking/RankingLayout';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';
import { getTier, TIERS } from '@/lib/rating';

export const meta: PageMeta = { title: 'Bảng xếp hạng Rating - CodeProOJ / Codeforces', bodyClass: 'ranking-page', css: RANKING_CSS };

interface RatingItem { rank: number; username: string; rating: number; max_rating: number; tier: string; badge: string; contests_count: number }

const PAGE_SIZE = 50;
// Ranges come from the shared tier table, so the labels always match the backend's tiers.
const TIER_OPTIONS = TIERS.map((tier, index) => {
  const next = TIERS[index - 1];
  const range = !next ? `≥ ${tier.min}` : tier.min <= 1 ? `< ${next.min}` : `${tier.min} - ${next.min - 1}`;
  return { value: tier.name, label: `${tier.name} (${range})` };
});

export default function RatingRanking() {
  const [tier, setTier] = useState('');
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), page_size: String(PAGE_SIZE) });
  if (tier) params.set('tier', tier);
  if (search) params.set('search', search);
  const { data, error } = useApi<{ total: number; items: RatingItem[] }>(`/api/v1/rankings/rating/?${params}`);

  return (
    <RankingLayout page="rating" icon="bolt" title="Bảng xếp hạng Elo / Codeforces Rating" subtitle="Bảng phân hạng trình độ lập trình viên theo hệ thống tính điểm Elo & Codeforces chuẩn quốc tế.">
      <main className="ranking-card">
        <div className="ranking-controls">
          <select className="ranking-select" aria-label="Lọc theo danh hiệu" value={tier} onChange={event => { setTier(event.target.value); setPage(1); }}>
            <option value="">Tất cả danh hiệu (Tiers)</option>
            {TIER_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            <i className="fi fi-rr-search" aria-hidden="true" style={{ position: 'absolute', left: 12, color: 'var(--color-text-muted)' }} />
            <input type="text" className="ranking-input" style={{ paddingLeft: 36 }} aria-label="Tìm thí sinh (Enter để tìm)" placeholder="Tìm thí sinh..."
              value={text} onChange={event => setText(event.target.value)}
              onKeyDown={event => { if (event.key === 'Enter') { setSearch(text.trim()); setPage(1); } }} />
          </div>
        </div>
        <div className="table-wrapper">
          <table className="ranking-table">
            <thead>
              <tr>
                <th style={{ width: 70 }}>#</th><th>Thí sinh</th><th style={{ width: 140 }}>Current Rating</th>
                <th style={{ width: 130 }}>Max Rating</th><th style={{ width: 170 }}>Danh hiệu (Tier)</th><th style={{ width: 120 }}>Số kỳ thi</th>
              </tr>
            </thead>
            <tbody>
              {error ? <MessageRow span={6} error>{`Lỗi: ${error.message}`}</MessageRow>
                : !data ? <MessageRow span={6}>Đang tải danh sách rating...</MessageRow>
                  : !data.items.length ? <MessageRow span={6}>Không có thí sinh nào trong danh mục này.</MessageRow>
                    : data.items.map(item => (
                      <tr key={item.username}>
                        <td><RankBadge rank={item.rank} /></td>
                        <td><UserCell username={item.username} rating={item.rating} /></td>
                        <td><strong className={getTier(item.rating).className} style={{ fontSize: 15 }}>{item.rating}</strong></td>
                        <td><span style={{ color: 'var(--color-text-muted)' }}>{item.max_rating}</span></td>
                        <td><span className={`rating-pill pill-${(item.badge || (item.rating ? 'new' : 'ur')).toLowerCase()}`}>{item.tier || 'Unrated'}</span></td>
                        <td><strong>{item.contests_count || 0}</strong></td>
                      </tr>
                    ))}
            </tbody>
          </table>
        </div>
        {data && <Pagination total={data.total} page={page} pageSize={PAGE_SIZE} onChange={setPage} />}
      </main>
    </RankingLayout>
  );
}

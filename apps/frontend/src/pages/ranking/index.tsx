import { useEffect, useState } from 'react';
import { MessageRow, Pagination, RANKING_CSS, RankBadge, RankingLayout, UserCell } from '@/features/ranking/RankingLayout';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';
import { getTier } from '@/lib/rating';

export const meta: PageMeta = {
  title: 'Bảng xếp hạng Tổng thể - CodeProOJ / Codeforces Leaderboard',
  bodyClass: 'ranking-page',
  css: RANKING_CSS,
};

interface GlobalItem {
  rank: number; username: string; rating: number; score: number; solved: number;
  country: string; school: string; badge: string; is_verified: boolean;
}

const PAGE_SIZE = 50;
const COUNTRIES = [['Vietnam', 'Việt Nam'], ['Japan', 'Nhật Bản'], ['Singapore', 'Singapore'], ['United States', 'Hoa Kỳ']];

export default function GlobalRanking() {
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('');
  const [page, setPage] = useState(1);

  // Typing waits 300 ms before searching; Enter searches at once.
  useEffect(() => {
    const timer = setTimeout(() => { setSearch(text.trim()); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [text]);

  const params = new URLSearchParams({ page: String(page), page_size: String(PAGE_SIZE) });
  if (search) params.set('search', search);
  if (country) params.set('country', country);
  const { data, error } = useApi<{ total: number; items: GlobalItem[] }>(`/api/v1/rankings/global/?${params}`);

  return (
    <RankingLayout page="index" icon="trophy" title="Xếp hạng" subtitle="Thứ hạng thành viên theo điểm và số bài đã giải.">
      <main className="ranking-card">
        <div className="ranking-controls">
          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            <i className="fi fi-rr-search" aria-hidden="true" style={{ position: 'absolute', left: 12, color: 'var(--color-text-muted)' }} />
            <input type="text" className="ranking-input" style={{ paddingLeft: 36 }} aria-label="Tìm thành viên hoặc trường" placeholder="Tìm kiếm thành viên hoặc trường..."
              value={text} onChange={event => setText(event.target.value)}
              onKeyDown={event => { if (event.key === 'Enter') { setSearch(text.trim()); setPage(1); } }} />
          </div>
          <select className="ranking-select" aria-label="Lọc theo quốc gia" value={country} onChange={event => { setCountry(event.target.value); setPage(1); }}>
            <option value="">Tất cả quốc gia</option>
            {COUNTRIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="table-wrapper">
          <table className="ranking-table">
            <thead>
              <tr>
                <th style={{ width: 70 }}>Hạng</th><th>Thành viên</th><th style={{ width: 140 }}>Rating</th>
                <th style={{ width: 110 }}>Đã giải</th><th style={{ width: 110 }}>Điểm</th><th style={{ width: 150 }}>Quốc gia</th>
              </tr>
            </thead>
            <tbody>
              {error ? <MessageRow span={6} error>{`Lỗi tải dữ liệu: ${error.message}`}</MessageRow>
                : !data ? <MessageRow span={6}>Đang tải bảng xếp hạng...</MessageRow>
                  : !data.items.length ? <MessageRow span={6}>Không có dữ liệu xếp hạng.</MessageRow>
                    : data.items.map(item => {
                      const badge = item.badge || (item.rating ? 'NEW' : 'UR');
                      return (
                        <tr key={item.username}>
                          <td><RankBadge rank={item.rank} /></td>
                          <td><UserCell username={item.username} rating={item.rating} school={item.school} verified={item.is_verified} /></td>
                          <td>
                            <UserRating rating={item.rating} />
                            <span className={`rating-pill pill-${badge.toLowerCase()}`} style={{ marginLeft: 6 }}>{badge}</span>
                          </td>
                          <td><strong>{item.solved}</strong></td>
                          <td><strong style={{ color: 'var(--color-primary)' }}>{item.score}</strong></td>
                          <td>{item.country || 'Vietnam'}</td>
                        </tr>
                      );
                    })}
            </tbody>
          </table>
        </div>
        {data && <Pagination total={data.total} page={page} pageSize={PAGE_SIZE} onChange={setPage} />}
      </main>
    </RankingLayout>
  );
}

function UserRating({ rating }: { rating: number }) {
  return <span className={getTier(rating).className} style={{ fontWeight: 700 }}>{rating}</span>;
}

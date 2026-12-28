import { GroupRanking } from '@/features/ranking/GroupRanking';
import { RANKING_CSS_LATE_NAV } from '@/features/ranking/RankingLayout';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bảng xếp hạng Quốc gia - CodeProOJ / Codeforces', bodyClass: 'ranking-page', css: RANKING_CSS_LATE_NAV };

interface Country { country: string; users_count: number; total_solved: number; avg_rating: number | null; top_user: string | null }

export default function CountryRanking() {
  return (
    <GroupRanking<Country> page="country" icon="globe" title="Bảng xếp hạng Quốc gia" noun="quốc gia"
      subtitle="Thống kê số lượng thành viên, tổng bài giải và điểm rating trung bình theo quốc gia."
      path="/api/v1/rankings/country/" pick={body => body.countries} columns={['Quốc gia', 'Số thí sinh', 'Thí sinh dẫn đầu']}
      toGroup={item => ({ key: item.country, name: <strong>{item.country}</strong>, members: item.users_count, solved: item.total_solved, rating: item.avg_rating, top: item.top_user })} />
  );
}

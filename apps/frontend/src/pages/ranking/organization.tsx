import { GroupRanking } from '@/features/ranking/GroupRanking';
import { RANKING_CSS_LATE_NAV } from '@/features/ranking/RankingLayout';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bảng xếp hạng Tổ chức / CLB - CodeProOJ', bodyClass: 'ranking-page', css: RANKING_CSS_LATE_NAV };

interface Organization { id: number; name: string; short_name: string; members_count: number; total_solved: number; avg_rating: number | null; top_member: string | null }

export default function OrganizationRanking() {
  return (
    <GroupRanking<Organization> page="organization" icon="building" title="Bảng xếp hạng Câu lạc bộ & Tổ chức" noun="tổ chức"
      subtitle="Bảng xếp hạng các câu lạc bộ lập trình, đội tuyển tin học và tổ chức thành viên."
      path="/api/v1/rankings/organization/" pick={body => body.organizations} columns={['Tổ chức / Câu lạc bộ', 'Thành viên', 'Thành viên tiêu biểu']}
      toGroup={item => ({
        key: String(item.id), members: item.members_count, solved: item.total_solved, rating: item.avg_rating, top: item.top_member,
        name: <><strong>{item.name}</strong><span style={{ color: 'var(--color-text-muted)', fontSize: 12, marginLeft: 8 }}>{`(${item.short_name})`}</span></>,
      })} />
  );
}

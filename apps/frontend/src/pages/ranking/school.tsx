import { GroupRanking } from '@/features/ranking/GroupRanking';
import { RANKING_CSS_LATE_NAV } from '@/features/ranking/RankingLayout';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bảng xếp hạng Trường học - CodeProOJ / Codeforces', bodyClass: 'ranking-page', css: RANKING_CSS_LATE_NAV };

interface School { school: string; students_count: number; total_solved: number; avg_rating: number | null; top_student: string | null }

export default function SchoolRanking() {
  return (
    <GroupRanking<School> page="school" icon="graduation-cap" title="Bảng xếp hạng Trường học / Đại học" noun="trường học"
      subtitle="Số thành viên, số bài đã giải và rating trung bình theo trường."
      path="/api/v1/rankings/school/" pick={body => body.schools} columns={['Trường học / Viện đào tạo', 'Số sinh viên', 'Thành viên tiêu biểu']}
      toGroup={item => ({ key: item.school, name: <strong>{item.school}</strong>, members: item.students_count, solved: item.total_solved, rating: item.avg_rating, top: item.top_student })} />
  );
}

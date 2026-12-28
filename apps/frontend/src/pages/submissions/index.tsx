import { SubmissionList } from '@/features/submissions/SubmissionList';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Danh sách bài nộp - CodeProOJ',
  bodyClass: 'page-wrapper',
  css: [
    '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
    '/frontend/css/global/common.css', '/frontend/css/global/icons.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/footer.css', '/frontend/css/submissions/status.css', '/frontend/css/submissions/list.css',
    '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

/** /submissions; also opened as /problems/{code}/submissions (?problem=) and with ?user=, ?language=, ?verdict=, ?page=. */
export default function Submissions() {
  return <SubmissionList title="Trạng thái & Lịch sử nộp bài" icon="list-check" />;
}

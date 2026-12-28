import { useState } from 'react';
import { LIST_CSS, SubmissionList } from '@/features/submissions/SubmissionList';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bài nộp kỳ thi - Online Judge', bodyClass: 'page-wrapper', css: LIST_CSS };

/** Served at /submissions/contest/{key}; ?contest= also works. */
export default function ContestSubmissions() {
  const [contest] = useState(() => decodeURIComponent(location.pathname.match(/^\/submissions\/contest\/([^/]+)/)?.[1] || '') || query('contest'));
  return <SubmissionList title="Bài nộp trong kỳ thi" icon="flag" contest={contest || undefined} problemPlaceholder="Mã bài" />;
}

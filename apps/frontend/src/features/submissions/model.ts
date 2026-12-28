/** One row of /api/v1/submissions/ (time already in ms, memory already in MB). */
export interface SubmissionRow {
  id: number;
  user: string;
  problem: string;
  problem_name: string;
  language: string;
  language_key: string;
  score: number;
  verdict: string;
  status: string;
  execution_time: number;
  memory_used: number;
  date: string;
  contest: string | null;
}

export interface SubmissionPage {
  page: number;
  total: number;
  total_pages: number;
  items: SubmissionRow[];
}

const PENDING = ['QU', 'P', 'G', 'J', 'QUEUED', 'JUDGING', 'COMPILING', 'RUNNING', 'CHECKING', 'PENDING'];
/** True while the judge has not finished; `status` is the v2 Submission.status (QU, P, G, D). */
export const isPending = (result?: string | null, status?: string | null) =>
  PENDING.includes((status || '').toUpperCase()) || PENDING.includes((result || '').toUpperCase());

export const VERDICT_OPTIONS: [string, string][] = [
  ['AC', 'Accepted (AC)'], ['WA', 'Wrong Answer (WA)'], ['TLE', 'Time Limit Exceeded (TLE)'],
  ['MLE', 'Memory Limit Exceeded (MLE)'], ['RTE', 'Runtime Error (RTE)'], ['CE', 'Compilation Error (CE)'],
];

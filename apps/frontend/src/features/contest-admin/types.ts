/** Row of GET /api/v1/contest-admin/contests/:key/problems. */
export interface ContestProblem {
  id: number;
  problem_id: number;
  prefix: string;
  order: number;
  code: string;
  name: string;
  points: number;
  /** Seconds. */
  time_limit: number;
  /** Kilobytes. */
  memory_limit: number;
  difficulty: string;
  status: 'Ready' | 'Draft';
  solved_count: number;
  submissions_count: number;
  is_internal: boolean;
}

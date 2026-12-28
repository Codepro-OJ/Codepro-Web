import { useApi } from '@/lib/api';

/** GET /api/v1/home/summary (backend/api/v1/home_views.py), public. */
export interface HomeSummary {
  status: string;
  stats: { users: number; problems: number; submissions: number; contests: number; ac_count: number };
  featured_contest: {
    key: string; name: string; format: string; problem_count: number;
    status: 'RUNNING' | 'UPCOMING' | 'ENDED'; status_display: string;
  } | null;
  featured_problems: { code: string; name: string; points: number; difficulty: string; ac_count: number; ac_rate: number }[];
  top_users: { username: string; rating: number; rank: string }[];
  recent_submissions: { id: number; problem_code: string; user: string; result: string; time_ms: number | null }[];
}

export const useHomeSummary = () => useApi<HomeSummary>('/api/v1/home/summary');

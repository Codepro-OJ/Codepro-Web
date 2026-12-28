import { getTier, getTierByName } from '@/lib/rating';

/** GET /api/v1/users/<username> (backend/users/api/profile/overview.py). */
export interface Profile {
  user_id: number;
  username: string;
  display_name: string;
  avatar: string;
  bio: string;
  country: string;
  school: string;
  organization: string;
  website: string;
  github: string;
  rating: number;
  rank: string;
  solved_count: number;
  is_verified: boolean;
  is_staff: boolean;
}

export interface Statistics {
  total_submissions: number;
  accepted_submissions: number;
  wrong_answers: number;
  compilation_errors: number;
  runtime_errors: number;
  time_limit_exceeded: number;
  memory_limit_exceeded: number;
  solved_problems: number;
  attempted_problems: number;
  ac_rate: number;
  contests: number;
  rating?: number;
}

export interface RatingInfo { rating: number; max_rating: number; rank: string; contest_count: number }

/** One row of the profile submission lists. `time_ms` is really seconds and `memory_kb` kilobytes. */
export interface ProfileSubmission {
  id: number;
  problem_code: string;
  problem_name: string;
  language: string;
  result: string | null;
  time_ms: number | null;
  memory_kb: number | null;
  score: number;
  /** Already formatted by the server, e.g. "14:05 18/12/2026". */
  date: string;
}

export interface Overview {
  profile: Profile;
  statistics: Statistics;
  rating: RatingInfo;
  recent_submissions: ProfileSubmission[];
}

/** Same rule as CPRating.getColor(rank, rating): a numeric rating wins, else the rank name. */
export const rankColor = (rank: string | null | undefined, rating?: number | null) =>
  typeof rating === 'number' && !Number.isNaN(rating) ? getTier(rating).color : getTierByName(rank).color;

const VERDICT_CLASS: Record<string, string> = { AC: 'verdict-ac', TLE: 'verdict-tle', RTE: 'verdict-rte', CE: 'verdict-ce' };
export const verdictClass = (verdict: string) => VERDICT_CLASS[verdict] || 'verdict-wa';

/** Username from /profile/<name>/..., ?username= / ?user=, else the signed-in user. Call inside components. */
export function profileUsername(cached: string): string {
  const parts = location.pathname.split('/').filter(Boolean);
  const index = parts.indexOf('profile');
  if (index !== -1 && parts[index + 1] && !parts[index + 1].endsWith('.html')) return decodeURIComponent(parts[index + 1]);
  const params = new URLSearchParams(location.search);
  return params.get('username') || params.get('user') || cached;
}

/** Stylesheets of the legacy profile pages; a page's inline <style> sat right before or right after theme.css. */
export function profileCss(page?: { css: string; afterTheme?: boolean }): string[] {
  const own = page ? [`/frontend/css/pages/${page.css}.css`] : [];
  return [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
    '/frontend/css/profile/profile.css', ...(page?.afterTheme ? [] : own), '/frontend/css/global/theme.css',
    ...(page?.afterTheme ? own : []), '/frontend/css/global/site-refresh.css',
  ];
}

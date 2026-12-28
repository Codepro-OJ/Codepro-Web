/** Shapes of /api/v1/contests/*, checked against backend/api/v1/contests/views.py. */
export type ContestStatus = 'UPCOMING' | 'RUNNING' | 'FINISHED';
export type ProblemStatus = 'solved' | 'attempted' | 'not_attempted';

export interface V1<T> { status: number; data: T }

export interface ContestSummary {
  key: string;
  name: string;
  description: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  status: ContestStatus;
  format: string;
  problems_count: number;
  participants_count: number;
  is_registered: boolean;
  is_other_active: boolean;
}

export interface ContestProblemRow {
  letter: string;
  code: string;
  name: string;
  points: number;
  status: ProblemStatus;
  solved_count: number;
  submission_count: number;
}

export interface Dashboard {
  contest: { key: string; name: string; description: string; start_time: string; end_time: string; status: ContestStatus };
  problems: ContestProblemRow[];
  user_stats: { total_score: number };
  is_registered: boolean;
  active_other_contest: { key: string; name: string } | null;
}

export interface ProblemDetail {
  contest: { key: string; name: string; end_time: string };
  problem: {
    letter: string; code: string; name: string; points: number;
    /** Seconds. */ time_limit: number;
    /** Kilobytes. */ memory_limit: number;
    description: string; user_status: ProblemStatus;
  };
  sidebar: { letter: string; code: string; name: string; points: number; status: ProblemStatus }[];
}

export interface ContestSubmissionRow {
  id: number;
  user: string;
  problem_letter: string;
  problem_name: string;
  language: string;
  result: string;
  score: number;
  time_ms: number;
  date: string;
}

export interface RankCell { status: 'AC' | 'WA' | 'none'; tries: number; time: number }
export interface Ranking {
  contest: { key: string; name: string; problems: { letter: string; code: string; points: number }[] };
  scoreboard: { rank: number; user: string; rank_title: string; solved: number; total_score: number; penalty: number; problems: Record<string, RankCell> }[];
}

/** /api/v2/clarifications (ClarificationSerializer). */
export interface Clarification {
  id: number;
  user: string;
  problem_code?: string;
  question: string;
  answer: string;
  is_public: boolean;
  date: string;
}

export const STATUS_LABEL: Record<ContestStatus, string> = { RUNNING: 'Đang thi', UPCOMING: 'Sắp mở', FINISHED: 'Đã xong' };

/** Stylesheets of the old contest pages, in their cascade order. */
export function contestCss({ table = true, before = [] as string[], after = [] as string[] } = {}) {
  return [
    'global/icons', 'global/reset', 'global/variables', 'global/typography', 'global/common', 'components/navbar',
    'components/card', ...(table ? ['components/table'] : []), 'responsive/mobile', ...before, 'contest/contest-flow', ...after,
    'global/theme', 'global/site-refresh',
  ].map(name => `/frontend/css/${name}.css`);
}

export const contestUrl = (key: string, rest = '') => `/contests/${encodeURIComponent(key)}${rest}`;
export const contestApi = (key: string, rest = '') => `/api/v1/contests/${encodeURIComponent(key)}${rest}`;

/** "hh:mm:ss" until `end`; hours keep counting past 24 like the old pages. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`;
}

export const clockTime = (iso: string) => new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

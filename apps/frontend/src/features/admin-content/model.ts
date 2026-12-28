import type { Problem } from '@/features/problem/model';
import { api } from '@/lib/api';

/** Stylesheets shared by the admin content pages, in the legacy cascade order. */
export const ADMIN_CSS = [
  '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
  '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
  '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
  '/frontend/css/admin/dashboard.css',
];
export const THEME_CSS = ['/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css'];

/** Body of every response written with the backend's api_response()/dmoj_response(). */
export interface Envelope<T> { status: number; data: T }

export interface AdminProblem extends Problem {
  is_public?: boolean;
  status?: string;
}

export type Visibility = 'published' | 'hidden' | 'draft';
export const visibilityOf = (problem: { is_public?: boolean; status?: string }): Visibility =>
  problem.is_public ? 'published' : problem.status === 'ready' || problem.status === 'published' ? 'hidden' : 'draft';

/** Every problem, hidden ones included; the list API pages at most 1000 rows. */
export async function fetchAllProblems(signal?: AbortSignal): Promise<AdminProblem[]> {
  const problems: AdminProblem[] = [];
  for (let page = 1; ; page++) {
    const body = await api<{ data: { objects: AdminProblem[]; has_more?: boolean } }>(
      `/api/v2/problems?all=1&page_size=1000&page=${page}`, { signal });
    problems.push(...body.data.objects);
    if (!body.data.has_more) return problems;
  }
}

/** Problem as /api/v1/problems/{code} returns it: memory in MB, statement from the package. */
export interface StudioProblem {
  id: number;
  code: string;
  title: string;
  time_limit: number;
  memory_limit: number;
  points: number;
  difficulty?: string;
  status: string;
  is_public: boolean;
  tags: string[];
  statement?: { markdown?: string; html?: string };
  testcase_count: number;
  checklist: ChecklistItem[];
  is_ready: boolean;
}

export interface ChecklistItem { id: string; name: string; ok: boolean; desc: string }

export interface Testcase {
  id: string;
  in_size: number;
  out_size: number;
  in_preview: string;
  out_preview: string;
  points: number;
  subtask: number;
  sample: boolean;
}

export interface JudgeFile { type: string; filename: string; code: string }

export const problemPath = (code: string) => `/api/v1/problems/${encodeURIComponent(code)}`;

/** ISO time from the server -> value of a datetime-local input, in the browser's time zone. */
export function toLocalInput(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

/** datetime-local value (local time) -> ISO time with zone, or null when empty. */
export const fromLocalInput = (value: string) => value ? new Date(value).toISOString() : null;

/** Local datetime-local value moved by `minutes`. */
export const addMinutes = (value: string, minutes: number) =>
  value ? toLocalInput(new Date(new Date(value).getTime() + minutes * 60000).toISOString()) : '';

export interface ContestSummary {
  key: string;
  name: string;
  start_time: string;
  end_time: string;
  /** Seconds. */
  time_limit: number | null;
  format_name: string;
  is_rated: boolean;
  is_visible: boolean;
  display_target: string;
  status: 'ongoing' | 'upcoming' | 'ended';
  participant_count: number;
}

/** Contest formats the backend scores (Contest.FORMAT_CHOICES). */
export const FORMATS: [string, string][] = [['icpc', 'ICPC (Penalty 20m / Wrong)'], ['ioi', 'IOI (Điểm từng Subtask lớn nhất)'], ['atcoder', 'AtCoder Format']];

export const contestPath = (key: string) => encodeURIComponent(key);

/** Old redirect pages: forward to `target`, keeping this page's query string. */
export function forwardQuery(target: string): string {
  const search = location.search.slice(1);
  return search ? `${target}${target.includes('?') ? '&' : '?'}${search}` : target;
}
export const REDIRECT_CSS = ['/frontend/css/global/icons.css', '/frontend/css/pages/admin-content-redirect.css', ...THEME_CSS];

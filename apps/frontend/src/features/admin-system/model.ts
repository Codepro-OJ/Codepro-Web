import { api } from '@/lib/api';

/** In-memory platform switches kept by Django (GET/POST /api/v2/admin/system). */
export interface SystemState {
  maintenance_mode?: boolean;
  global_announcement?: string;
  announcement_active?: boolean;
}

export type SystemAction =
  | { action: 'toggle_maintenance'; enabled: boolean }
  | { action: 'set_announcement'; message: string; active: boolean }
  | { action: 'flush_cache' };

export const postSystem = (body: SystemAction) =>
  api<{ data: { message: string; state?: SystemState } }>('/api/v2/admin/system', { method: 'POST', body });

/** Worker as returned by GET /api/v1/admin/judge/workers. */
export interface JudgeWorker {
  id: string;
  name: string;
  status: string;
  supported_languages?: string[];
  active_jobs?: number;
  memory_limit?: number;
}

export const isWorkerUp = (worker: JudgeWorker) => worker.status === 'ONLINE' || worker.status === 'BUSY';

/** Contest row of GET /api/v1/contest-admin/contests. */
export interface AdminContest {
  key: string;
  name: string;
  status: 'UPCOMING' | 'RUNNING' | 'FINISHED';
  problems_count: number;
  submissions_count: number;
}

/** Profile row of /api/v2/users and /api/v2/user/<name> for staff. */
export interface AdminUser {
  username: string;
  email?: string;
  display_name?: string;
  about?: string;
  rating?: number | null;
  problem_count?: number;
  role?: string;
  is_staff?: boolean;
  is_superuser?: boolean;
  is_active?: boolean;
  is_verified?: boolean;
  date_joined?: string;
}

export type Role = 'admin' | 'teacher' | 'setter' | 'user';

/** Same rule as the backend serializer, so the badge matches what the server enforces. */
export function effectiveRole(user: AdminUser): Role {
  if (user.is_superuser || (user.is_staff && user.role === 'admin')) return 'admin';
  if (user.role === 'teacher') return 'teacher';
  if (user.role === 'setter' || user.is_staff) return 'setter';
  return 'user';
}

/** Fields accepted by POST /api/v2/admin/users/<name>/role (superuser only). */
export interface UserUpdate {
  role?: Role;
  is_active?: boolean;
  password?: string;
  rating?: number;
  is_verified?: boolean;
  email?: string;
  display_name?: string;
  about?: string;
}

export const updateUser = (username: string, body: UserUpdate) =>
  api<{ data: { message: string } }>(`/api/v2/admin/users/${encodeURIComponent(username)}/role`, { method: 'POST', body });

export const verdictClass = (result?: string | null) => result === 'AC' ? 'bv-AC' : result === 'WA' ? 'bv-WA' : 'bv-other';

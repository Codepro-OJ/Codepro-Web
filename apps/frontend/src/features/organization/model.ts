import { api } from '@/lib/api';
import { t } from '@/lib/i18n';

/** Every organization endpoint wraps its payload as { status, data, ... }. */
export interface Envelope<T> { status: number; data: T; message?: string; error?: string }

export interface Organization {
  id: number;
  slug: string;
  name: string;
  short_name?: string;
  about?: string;
  description?: string;
  logo?: string;
  website?: string;
  is_open?: boolean;
  verified?: boolean;
  member_count?: number;
  problem_count?: number;
  contest_count?: number;
  user_role?: string | null;
  /** Display hint only: the API checks organization.edit on every write. */
  can_manage?: boolean;
}

export interface Member {
  id: number;
  username: string;
  display_name: string;
  role_name: string;
  role_color: string;
  status: string;
  rating: number;
  display_rank: string;
  is_verified: boolean;
  solved_count: number;
  joined_at: string;
}

export interface Role {
  id: number;
  name: string;
  color: string;
  is_default: boolean;
  permissions: string[];
  member_count: number;
}

export type ContestStatus = 'RUNNING' | 'UPCOMING' | 'FINISHED';

export interface OrgContest {
  key: string;
  name: string;
  description?: string;
  format: string;
  is_rated: boolean;
  start_time: string;
  duration_minutes: number;
  status: ContestStatus;
  problems_count: number;
  participants_count: number;
}

export interface ContestsResponse extends Envelope<OrgContest[]> {
  is_member?: boolean;
  requires_membership?: boolean;
  member_role?: string;
  organization_name?: string;
  total_contests?: number;
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface OrgProblem {
  code: string;
  name: string;
  points: number;
  time_limit: number;
  /** Kilobytes. */
  memory_limit?: number;
  difficulty: Difficulty;
  is_internal: boolean;
  solved_count: number;
  total_submissions: number;
  ac_rate: number;
}

export interface RankRow {
  rank: number;
  username: string;
  display_name: string;
  role: string;
  role_color: string;
  rating: number;
  display_rank: string;
  is_verified: boolean;
  solved_count: number;
  points: number;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  summary?: string;
  is_pinned: boolean;
  author_username: string;
  author_display_name?: string;
  created_at: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  badge_type: string;
  created_at: string;
}

export interface Activity {
  id: number;
  username: string;
  action: string;
  target_title?: string;
  created_at: string;
}

export interface AuditEntry {
  id: number;
  actor_username: string;
  action: string;
  target: string;
  ip?: string | null;
  details?: string;
  created_at: string;
}

export interface Invitation {
  id: number;
  invitee_username: string;
  email?: string;
  role_name: string;
  inviter_username: string;
  status: string;
  created_at: string;
}

export const ORG_CSS = [
  '/frontend/css/global/theme.css', '/frontend/css/global/icons.css',
  '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
  '/frontend/css/global/common.css', '/frontend/css/global/icons.css', '/frontend/css/components/navbar.css',
  '/frontend/css/components/card.css',
];
const TAIL = ['/frontend/css/responsive/mobile.css', '/frontend/css/organization/organization.css'];
const END = ['/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css', '/frontend/css/pages/organization-frame.css'];
const TABLE = '/frontend/css/components/table.css';
const ADMIN = '/frontend/css/organization/admin.css';

/** Stylesheets of the legacy pages, in their cascade order. */
export function orgCss({ table = false, admin = false, extra = [] as string[] } = {}) {
  return [...ORG_CSS, ...(table ? [TABLE] : []), ...TAIL, ...extra, ...(admin ? [ADMIN] : []), ...END];
}

/** Slug from ?org=, then from /organizations/<slug>/..., like the old pages. Call inside components. */
export function orgSlug(): string {
  const fromQuery = new URLSearchParams(location.search).get('org');
  if (fromQuery) return fromQuery;
  const parts = location.pathname.split('/').filter(Boolean);
  const index = parts.indexOf('organizations');
  return index !== -1 && parts[index + 1] ? parts[index + 1] : 'codeprooj';
}

export const orgApi = (slug: string, path = '') => `/api/v1/organizations/${encodeURIComponent(slug)}/${path}`;
export const orgPage = (slug: string, path = '') => `/organizations/${encodeURIComponent(slug)}${path ? `/${path}` : ''}`;

/** Only http(s) URLs (relative paths included) may be used as links or images. */
export function safeUrl(value?: string | null): string {
  if (!value) return '';
  try {
    const url = new URL(value, location.origin);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export const dateVi = (value: string) => new Date(value).toLocaleDateString('vi-VN');
export const dateTimeVi = (value: string) =>
  `${dateVi(value)} ${new Date(value).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`;

export const DIFFICULTY_STYLE: Record<string, { background: string; color: string }> = {
  Easy: { background: 'rgba(16,185,129,.15)', color: 'var(--color-success)' },
  Medium: { background: 'rgba(245,158,11,.15)', color: 'var(--color-warning)' },
  Hard: { background: 'rgba(239,68,68,.15)', color: 'var(--color-danger)' },
};

/** Runs a write, shows the server's message like the old pages, and returns whether it succeeded. */
export async function orgWrite(path: string, method: string, body?: unknown): Promise<boolean> {
  try {
    const result = await api<{ message?: string }>(path, { method, body });
    if (result?.message) alert(t(result.message));
    return true;
  } catch (error) {
    alert(t((error as Error).message));
    return false;
  }
}

export async function joinOrg(slug: string) {
  if (await orgWrite(orgApi(slug, 'join/'), 'POST')) location.reload();
}

export async function leaveOrg(slug: string) {
  if (!confirm(t('Bạn có chắc chắn muốn rời khỏi tổ chức này?'))) return;
  if (await orgWrite(orgApi(slug, 'leave/'), 'POST')) location.reload();
}

export const BADGE_COLORS: Record<string, { background: string; color: string; border: string }> = {
  info: { background: 'rgba(59,130,246,.15)', color: 'var(--color-primary)', border: '1px solid var(--color-primary)' },
  warning: { background: 'rgba(245,158,11,.15)', color: 'var(--color-warning)', border: '1px solid #f59e0b' },
  success: { background: 'rgba(16,185,129,.15)', color: 'var(--color-success)', border: '1px solid #10b981' },
  danger: { background: 'rgba(239,68,68,.15)', color: 'var(--color-danger)', border: '1px solid #ef4444' },
};

/** Style of the filter inputs on the public members/problems pages. */
export const FILTER_STYLE = { background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 8, color: 'var(--color-text)', outline: 'none' };

/** Same rule as backend/organizations/permissions.py user_has_org_permission, for one role. */
export function roleGrants(role: Pick<Role, 'name' | 'permissions'>, permission: string): boolean {
  const granted = role.permissions;
  return role.name.toLowerCase() === 'owner' || granted.includes('*')
    || granted.includes(`${permission.split('.')[0]}.*`) || granted.includes(permission);
}

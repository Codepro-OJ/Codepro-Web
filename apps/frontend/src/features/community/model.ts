/** Every /api/v1/community response is { status, data }. */
export interface CommunityResponse<T> { status: number; data: T }
export interface Objects<T> { objects: T[] }

export const COMMUNITY_API = '/api/v1/community';

export interface Post {
  id: number;
  author_username: string;
  author_rating?: number | null;
  title: string;
  content: string;
  summary?: string;
  tags?: string[];
  is_pinned?: boolean;
  like_count?: number;
  comment_count?: number;
  view_count?: number;
  created_at: string;
}

export interface PostComment {
  id: number;
  author_username: string;
  content: string;
  created_at: string;
}

export interface ForumCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  thread_count?: number;
  post_count?: number;
}

export interface ThreadSummary {
  id: number;
  category_name: string;
  category_slug: string;
  author_username: string;
  title: string;
  is_pinned?: boolean;
  is_locked?: boolean;
  view_count?: number;
  reply_count?: number;
  last_activity_at: string;
  created_at: string;
}

export interface ThreadReply {
  id: number;
  author_username: string;
  content: string;
  created_at: string;
}

export interface Thread extends ThreadSummary {
  content: string;
  posts: ThreadReply[];
}

export interface Group {
  id: number;
  name: string;
  description?: string;
  owner_username: string;
  member_count?: number;
}

export interface Notification {
  id: number;
  notification_type: string;
  title: string;
  message: string;
  link?: string | null;
  is_read: boolean;
  created_at: string;
}

export interface Feed {
  posts: Post[];
  trending_threads: ThreadSummary[];
  top_coders: { username: string; rating?: number | null; display_rank?: string | null; problem_count?: number | null }[];
  upcoming_contests: { key: string; name: string; start_time: string }[];
}

export const initial = (name: string) => (Array.from(name || '?')[0] || '?').toUpperCase();
export const profileUrl = (username: string) => `/profile/${encodeURIComponent(username)}`;
export const postUrl = (id: number) => `/frontend/html/community/posts/detail.html?id=${id}`;
export const threadUrl = (id: number) => `/frontend/html/community/forum/thread.html?id=${id}`;
/** Day, month and time, as the legacy feed showed them. */
export const shortDate = (value: string) => new Date(value).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

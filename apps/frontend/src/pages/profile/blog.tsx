import { ProfileLayout } from '@/features/profile/ProfileLayout';
import { profileCss } from '@/features/profile/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bài viết & Chia sẻ | CodeProOJ', css: profileCss() };

interface Post { id: number; title: string; excerpt: string; created_at: string; views: number; link: string }

function Posts({ username }: { username: string }) {
  const { data, error } = useApi<{ results: Post[] }>(`/api/v1/users/${encodeURIComponent(username)}/blog`);
  const list = data?.results;
  return (
    <div className="profile-card">
      <h3 className="profile-card-title">Bài viết & Thảo luận (Blog & Posts)</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {error ? <div style={{ color: 'var(--color-danger)', padding: '1rem 0' }} role="alert">{`Không tải được bài viết: ${error.message}`}</div>
          : !list ? <div style={{ color: 'var(--color-text-muted)', padding: '1rem 0' }}>Đang tải bài viết...</div>
            : !list.length ? <div style={{ color: 'var(--color-text-muted)', padding: '1.5rem 0' }}>Tác giả này chưa đăng bài viết nào trên diễn đàn.</div>
              : list.map(post => (
                <div key={post.id} style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--profile-border)', borderRadius: 10, padding: '1.25rem' }}>
                  <a href={`/community/post/${post.id}`} style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-primary)', textDecoration: 'none' }} translate="no">{post.title}</a>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', margin: '0.35rem 0 0.65rem' }}>{`Đăng ngày: ${post.created_at} • Lượt xem: ${post.views}`}</div>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, margin: 0 }} translate="no">{post.excerpt}</p>
                </div>
              ))}
      </div>
    </div>
  );
}

export default function ProfileBlogPage() {
  return (
    <ProfileLayout tab="blog" title={name => `Blog - ${name}`}>
      {(_, username) => <Posts username={username} />}
    </ProfileLayout>
  );
}

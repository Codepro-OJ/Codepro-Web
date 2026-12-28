import { OrgLayout } from '@/features/organization/OrgLayout';
import { dateVi, orgApi, orgCss, orgPage, type Envelope, type Post } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Blog Tổ chức | CodeProOJ', css: orgCss() };

const message = { textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' } as const;

function Posts({ slug }: { slug: string }) {
  const blog = useApi<Envelope<Post[]>>(orgApi(slug, 'blog/'));
  const posts = blog.data?.data;
  if (blog.error) return <div role="alert" style={{ ...message, color: 'var(--color-danger)' }}>{blog.error.message}</div>;
  if (!posts) return <div role="status" style={message}>Đang tải bài viết...</div>;
  if (!posts.length) return <div style={message}>Chưa có bài viết nào được đăng tải.</div>;
  return (
    <>
      {posts.map(post => (
        <div key={post.id} className="card" style={{ padding: '1.75rem', borderRadius: 12, background: 'var(--color-surface)', border: '1px solid var(--color-card-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.65rem', marginBottom: '.5rem' }}>
            {post.is_pinned && <span style={{ background: 'rgba(239,68,68,.15)', color: 'var(--color-danger)', fontSize: '.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4 }}>GHIM</span>}
            <h4 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-text)', margin: 0 }} translate="no">{post.title}</h4>
          </div>
          <div style={{ fontSize: '.82rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
            Tác giả: <strong style={{ color: 'var(--color-primary)' }} translate="no">{post.author_display_name || post.author_username}</strong>{` • Đăng ngày ${dateVi(post.created_at)}`}
          </div>
          <p style={{ fontSize: '.92rem', color: 'var(--color-text-secondary)', lineHeight: 1.65, marginBottom: '1.25rem' }} translate="no">
            {post.summary || `${post.content.slice(0, 200)}...`}
          </p>
          <div><a href={orgPage(slug, `blog/${post.id}`)} className="btn-org-outline" style={{ padding: '.45rem 1rem', fontSize: '.84rem' }}>Đọc tiếp &rarr;</a></div>
        </div>
      ))}
    </>
  );
}

export default function OrganizationBlog() {
  return (
    <OrgLayout tab="blog" title={meta.title}>
      {slug => (
        <div className="org-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h3 className="org-panel-title">Bài Viết &amp; Tin Tức Hoạt Động</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}><Posts slug={slug} /></div>
        </div>
      )}
    </OrgLayout>
  );
}

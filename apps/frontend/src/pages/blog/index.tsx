import { Navbar } from '@/components/Navbar';
import { blogCss, blogDate, type BlogPost } from '@/features/blog/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Blog Kỹ Thuật & Thuật Toán | CodeProOJ', css: blogCss('index') };

/** Plain-text preview of a Markdown/HTML body; shown as text, never as HTML. */
const excerpt = (body: string) => {
  const text = body.replace(/<[^>]*>/g, ' ').replace(/[#*`>_~]/g, '').replace(/\s+/g, ' ').trim();
  return text.length > 180 ? `${text.slice(0, 180)}...` : text;
};
const empty = { textAlign: 'center' as const, padding: '3rem', color: 'var(--color-text-muted)' };

export default function BlogIndex() {
  const list = useApi<{ data: { objects: BlogPost[] } }>('/api/v2/blogs');
  const posts = list.data?.data.objects;
  return (
    <>
      <Navbar />
      <div className="blog-header-hero">
        <div className="container">
          <h1 className="hero-title">Blog</h1>
          <p className="hero-sub">Lời giải, ghi chú thuật toán và thông báo.</p>
        </div>
      </div>
      <main className="container">
        <div className="blog-layout">
          <div aria-live="polite">
            {list.error ? <div role="alert" style={empty}>{`Không thể tải danh sách bài viết: ${list.error.message}`}</div>
              : !posts ? <div style={empty}>Đang tải danh sách bài viết...</div>
                : !posts.length ? <div style={empty}>Chưa có bài viết nào.</div>
                  : posts.map(post => (
                    <a key={post.id} href={`/blog/${encodeURIComponent(post.slug)}`} className="post-card">
                      <h2 className="post-title" translate="no">{post.title}</h2>
                      <p className="post-excerpt" translate="no">{excerpt(post.body || '')}</p>
                      <div className="post-meta">
                        <div className="author-info">
                          <div className="author-avatar-sm" aria-hidden="true" translate="no">{(Array.from(post.author_name || 'A')[0]).toUpperCase()}</div>
                          <span translate="no">{post.author_name}</span>
                        </div>
                        <div>{`${blogDate(post.publish_on)}`}</div>
                      </div>
                    </a>
                  ))}
          </div>
          <aside>
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ marginTop: 0, fontSize: '1.1rem', color: 'var(--color-text)' }}>Đóng góp bài viết</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>Thành viên có thể gửi lời giải và ghi chú của mình.</p>
              <a href="/frontend/html/community/posts/create.html" className="btn btn-primary" style={{ display: 'block', textAlign: 'center', width: '100%', marginTop: '1rem' }}>Viết bài mới</a>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}

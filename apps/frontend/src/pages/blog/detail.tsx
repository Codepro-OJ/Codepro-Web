import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { Markdown } from '@/components/Markdown';
import { Navbar } from '@/components/Navbar';
import { blogCss, blogDate, commentPage, type BlogComment, type BlogPost } from '@/features/blog/model';
import { api, useApi } from '@/lib/api';
import { formatDate, query } from '@/lib/format';
import { t } from '@/lib/i18n';
import { usePageTitle, type PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Chi Tiết Bài Viết | CodeProOJ Blog', css: blogCss('detail') };

const card = { marginBottom: '1.5rem', background: 'var(--color-card)' };

function Comments({ post }: { post: BlogPost }) {
  const path = `/api/v2/comments?page=${encodeURIComponent(commentPage(post))}`;
  const list = useApi<{ data: { objects: BlogComment[] } }>(path);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const comments = list.data?.data.objects;

  const send = async () => {
    if (!text.trim()) return alert(t('Vui lòng nhập nội dung bình luận!'));
    setBusy(true);
    try {
      await api('/api/v2/comments', { method: 'POST', body: { page: commentPage(post), body: text.trim() } });
      setText('');
      await list.reload();
    } catch (error) {
      alert(t((error as Error).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <h3 style={{ color: 'var(--color-text)', fontSize: '1.3rem', marginBottom: '1.25rem' }}><Icon name="send" /> {`Bình luận & Thảo luận (${comments?.length ?? 0})`}</h3>
      <div className="card" style={card}>
        <textarea aria-label="Bình luận của bạn" rows={3} className="form-input" placeholder="Viết bình luận của bạn (Hỗ trợ Markdown)..." value={text} onChange={event => setText(event.target.value)}
          style={{ width: '100%', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '0.75rem', color: 'var(--color-text)', outline: 'none' }} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={send}>{busy ? 'Đang gửi...' : 'Gửi bình luận'}</button>
        </div>
      </div>
      <div aria-live="polite">
        {list.error ? <p role="alert" style={{ color: 'var(--color-text-muted)' }}>{`Không thể tải bình luận: ${list.error.message}`}</p>
          : !comments ? <p style={{ color: 'var(--color-text-muted)' }}>Đang tải bình luận...</p>
            : !comments.length ? <p style={{ color: 'var(--color-text-muted)' }}>Chưa có bình luận nào.</p>
              : comments.map(comment => (
                <div key={comment.id} className="comment-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                    <strong translate="no" style={{ color: 'var(--color-primary)' }}>@{comment.author_name}</strong>
                    <span style={{ color: 'var(--color-text-dim)' }}>{formatDate(comment.time)}</span>
                  </div>
                  <Markdown source={comment.body} />
                </div>
              ))}
      </div>
    </section>
  );
}

export default function BlogDetail() {
  // The gateway sends /blog/<slug> here as ?slug=.
  const [slug] = useState(() => query('slug'));
  const detail = useApi<{ data: { object: BlogPost } }>(slug ? `/api/v2/blog/${encodeURIComponent(slug)}` : null);
  const post = detail.data?.data.object;
  usePageTitle(post ? `${post.title} | CodeProOJ Blog` : meta.title);
  const missing = !slug || detail.error;

  return (
    <>
      <Navbar />
      <main className="article-container">
        <div style={{ marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--color-text-dim)' }}>
          <a href="/blog" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>← Quay lại Blog</a>
        </div>
        <article className="article-header">
          <h1 className="article-title" translate={post ? 'no' : undefined}>{post?.title || (missing ? 'Không tìm thấy bài viết' : 'Đang tải bài viết...')}</h1>
          {post && (
            <div className="article-meta">
              <span>Tác giả: <span translate="no">@{post.author_name}</span></span> &bull; <span>{`Ngày đăng: ${blogDate(post.publish_on)}`}</span>
            </div>
          )}
        </article>
        {missing && <p role="alert" className="article-content">{detail.error?.message || 'Thiếu mã bài viết trong đường dẫn.'}</p>}
        {post && <>
          <Markdown className="article-content" source={post.body || ''} copyButtons />
          <div className="card" style={{ marginBottom: '3rem', background: 'var(--color-card)', border: '1px solid var(--color-border-subtle)', padding: '1.5rem', display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
            <div aria-hidden="true" translate="no" style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--color-primary)', color: 'var(--color-on-primary)', fontWeight: 800, fontSize: '1.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {Array.from(post.author_name || 'A')[0].toUpperCase()}
            </div>
            <div>
              <h3 translate="no" style={{ margin: '0 0 0.35rem 0', color: 'var(--color-text)' }}>@{post.author_name}</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>Cộng tác viên nội dung &amp; Ban chuyên môn thuật toán CodeProOJ.</p>
            </div>
          </div>
          <Comments post={post} />
        </>}
      </main>
    </>
  );
}

import { useState } from 'react';
import { Markdown } from '@/components/Markdown';
import { Navbar } from '@/components/Navbar';
import { dateVi, orgApi, orgCss, orgPage, orgSlug, type Envelope, type Post } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import { usePageTitle, type PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bài viết Tổ chức | CodeProOJ', css: orgCss() };

function postId() {
  return new URLSearchParams(location.search).get('id') || location.pathname.split('/').filter(Boolean).pop() || '';
}

export default function OrganizationBlogDetail() {
  const [slug] = useState(orgSlug);
  const [id] = useState(postId);
  const detail = useApi<Envelope<Post>>(orgApi(slug, `blog/${encodeURIComponent(id)}/`));
  const post = detail.data?.data;
  usePageTitle(post ? `${post.title} | CodeProOJ` : meta.title);
  return (
    <>
      <Navbar />
      <main className="org-container" style={{ maxWidth: 960 }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <a href={orgPage(slug, 'blog')} style={{ color: 'var(--color-primary)', fontSize: '.88rem', display: 'inline-flex', alignItems: 'center', gap: '.35rem' }}>&larr; Quay lại danh sách bài viết</a>
        </div>
        <article className="card" style={{ padding: '2.5rem', borderRadius: 14, background: 'var(--color-surface)', border: '1px solid var(--color-card-border)' }}>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--color-text)', marginBottom: '.75rem', lineHeight: 1.35 }} translate={post ? 'no' : undefined}>
            {post ? post.title : detail.error ? 'Không tìm thấy bài viết' : 'Đang tải...'}
          </h1>
          {detail.error && detail.error.status !== 404 && <p role="alert" style={{ color: 'var(--color-danger)' }}>{detail.error.message}</p>}
          {post && (
            <>
              <div style={{ fontSize: '.85rem', color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '1.25rem', marginBottom: '1.5rem' }}>
                Tác giả: <strong style={{ color: 'var(--color-primary)' }} translate="no">{post.author_display_name || post.author_username}</strong>{` • Ngày đăng: ${dateVi(post.created_at)}`}
              </div>
              <div style={{ fontSize: '1.02rem', color: 'var(--color-text-secondary)', lineHeight: 1.8 }}><Markdown source={post.content} copyButtons /></div>
            </>
          )}
        </article>
      </main>
    </>
  );
}

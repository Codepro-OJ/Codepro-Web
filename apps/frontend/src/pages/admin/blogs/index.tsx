import { useMemo, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { Markdown } from '@/components/Markdown';
import { Modal } from '@/components/Modal';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Quản Lý Blog & Bài Viết | CodeProOJ Admin',
  css: [
    '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
    '/frontend/css/global/common.css', '/frontend/css/global/icons.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/admin/dashboard.css', '/frontend/css/global/theme.css', '/frontend/css/pages/admin-system-blogs.css',
    '/frontend/css/global/site-refresh.css',
  ],
};

interface Post {
  id: number;
  title: string;
  slug: string;
  author_name?: string;
  body?: string;
  publish_on?: string;
  is_visible?: boolean;
}

type Filter = 'all' | 'published' | 'draft';
const FIELD = { width: '100%', background: 'var(--color-surface, var(--color-bg))', border: '1px solid var(--border-color, var(--color-border))', borderRadius: 6, color: 'var(--color-text, #fff)', padding: '.55rem .75rem', fontSize: '.9rem', outline: 'none', boxSizing: 'border-box' } as const;
const LABEL = { display: 'block', fontSize: '.82rem', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '.35rem' } as const;

const slugify = (title: string) => title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function PostModal({ post, onClose, onSaved }: { post: Post | null; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(post?.title || '');
  const [slug, setSlug] = useState(post?.slug || '');
  const [body, setBody] = useState(post?.body || '');
  const [visible, setVisible] = useState(post ? post.is_visible !== false : true);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!title.trim() || !slug.trim()) return alert(t('Vui lòng nhập Tiêu đề và Slug của bài viết!'));
    setSaving(true);
    try {
      if (post) await api(`/api/v2/blog/${encodeURIComponent(post.slug)}`, { method: 'PUT', body: { title: title.trim(), body: body.trim(), is_visible: visible } });
      else await api('/api/v2/blogs', { method: 'POST', body: { title: title.trim(), slug: slug.trim(), body: body.trim(), is_visible: visible } });
      alert(t('✓ Đã lưu bài viết thành công!'));
      onSaved();
    } catch (error) {
      alert(`${t('Lỗi')}: ${(error as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  const heading = post ? `Chỉnh Sửa Bài Viết: ${post.title}` : 'Soạn Thảo Bài Viết Mới';
  return (
    <Modal label={heading} onClose={onClose} className="modal-content-wide">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color, var(--color-border-subtle))', paddingBottom: '.75rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--color-text, #fff)' }}>{heading}</h3>
        <button type="button" onClick={onClose} aria-label="Đóng" style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: '1.4rem', cursor: 'pointer' }}>&times;</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div>
            <label htmlFor="postTitle" style={LABEL}>Tiêu đề bài viết *</label>
            <input id="postTitle" type="text" style={FIELD} value={title} placeholder="Ví dụ: Thông báo Kỳ thi Lập trình CodeProOJ Contest 2026"
              onChange={event => { setTitle(event.target.value); if (!post) setSlug(slugify(event.target.value)); }} />
          </div>
          <div>
            <label htmlFor="postSlug" style={LABEL}>Đường dẫn tĩnh (Slug) *</label>
            <input id="postSlug" type="text" style={FIELD} value={slug} placeholder="thong-bao-contest-2026" disabled={Boolean(post)} onChange={event => setSlug(event.target.value)} translate="no" />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
            <input type="checkbox" id="postVisible" checked={visible} onChange={event => setVisible(event.target.checked)} style={{ width: 16, height: 16, cursor: 'pointer' }} />
            <label htmlFor="postVisible" style={{ fontSize: '.85rem', color: 'var(--color-text, var(--color-text-secondary))', cursor: 'pointer', fontWeight: 600 }}>Công khai bài viết ngay lập tức (Publish to Community)</label>
          </div>
          <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)' }}>Định dạng hỗ trợ: Markdown, LaTeX math ($..$)</div>
        </div>
        <div>
          <div className="editor-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={!preview} className={`editor-tab-btn${preview ? '' : ' active'}`} onClick={() => setPreview(false)}>Soạn thảo Markdown</button>
            <button type="button" role="tab" aria-selected={preview} className={`editor-tab-btn${preview ? ' active' : ''}`} onClick={() => setPreview(true)}>Xem trước (Live Preview)</button>
          </div>
          {preview ? (
            <div className="editor-preview">{body.trim() ? <Markdown source={body} /> : <em style={{ color: 'var(--color-text-dim)' }}>Chưa có nội dung.</em>}</div>
          ) : (
            <textarea aria-label="Nội dung Markdown" rows={12} value={body} onChange={event => setBody(event.target.value)}
              placeholder={'Viết nội dung bài viết bằng Markdown ở đây...\n\n## 1. Giới thiệu\nNội dung chi tiết...\n\n```cpp\n// Code mẫu C++\n#include <iostream>\nint main() { ... }\n```'}
              style={{ ...FIELD, padding: '.75rem', fontSize: '.88rem', fontFamily: 'monospace', lineHeight: 1.5 }} />
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.5rem', marginTop: '.5rem', borderTop: '1px solid var(--border-color, var(--color-border-subtle))', paddingTop: '1rem' }}>
          <button type="button" onClick={onClose} className="btn-top btn-top-secondary">Hủy</button>
          <button type="button" onClick={save} disabled={saving} className="btn-top btn-top-primary">{saving ? '⏳ Đang lưu...' : 'Lưu bài viết'}</button>
        </div>
      </div>
    </Modal>
  );
}

function PostRow({ post, index, onEdit, onDeleted }: { post: Post; index: number; onEdit: () => void; onDeleted: () => void }) {
  const [deleting, setDeleting] = useState(false);
  const published = post.is_visible !== false;

  async function remove() {
    if (!confirm(`${t('Bạn có chắc chắn muốn XÓA bài viết')} "${post.title}"? ${t('Thao tác này không thể hoàn tác!')}`)) return;
    setDeleting(true);
    try {
      await api(`/api/v2/blog/${encodeURIComponent(post.slug)}`, { method: 'DELETE' });
      alert(t('✓ Đã xóa bài viết thành công!'));
      onDeleted();
    } catch (error) {
      alert(`${t('Lỗi')}: ${(error as Error).message}`);
      setDeleting(false);
    }
  }

  return (
    <tr>
      <td style={{ color: 'var(--color-text-dim)', fontWeight: 600 }}>{index + 1}</td>
      <td>
        <div style={{ fontWeight: 700, color: 'var(--color-text, #fff)', fontSize: '.95rem' }} translate="no">{post.title}</div>
        <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)', marginTop: 2 }} translate="no">{`${(post.body || '').slice(0, 90).replace(/[#*`_]/g, '')}...`}</div>
      </td>
      <td><code style={{ color: 'var(--color-primary)', fontSize: '.82rem', background: 'rgba(96,165,250,0.1)', padding: '.2rem .4rem', borderRadius: 4 }} translate="no">{`/${post.slug}`}</code></td>
      <td><span style={{ fontWeight: 600, color: 'var(--color-text, var(--color-text-secondary))' }} translate="no">{post.author_name || '—'}</span></td>
      <td style={{ fontSize: '.82rem', color: 'var(--color-text-muted)' }}>
        {post.publish_on ? new Date(post.publish_on).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
      </td>
      <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}><span className={published ? 'badge-published' : 'badge-draft'}>{published ? '● CÔNG KHAI' : '○ BẢN NHÁP'}</span></td>
      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5 }}>
          <a href={`/frontend/html/blog/detail.html?slug=${encodeURIComponent(post.slug)}`} target="_blank" rel="noopener" className="btn-act" title="Xem trên trang công khai">Xem</a>
          <button type="button" onClick={onEdit} className="btn-act" title="Chỉnh sửa">Sửa</button>
          <button type="button" onClick={remove} disabled={deleting} className="btn-act btn-act-danger" title="Xóa bài" aria-label={`Xóa bài ${post.title}`}>🗑️</button>
        </div>
      </td>
    </tr>
  );
}

function Blogs() {
  const list = useApi<{ data: { objects: Post[] } }>('/api/v2/blogs?all=1');
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Post | null | 'new'>(null);
  const posts = list.data?.data.objects;
  const published = posts?.filter(post => post.is_visible !== false).length ?? 0;

  const visible = useMemo(() => {
    const text = search.trim().toLowerCase();
    return (posts || []).filter(post => {
      const isPublished = post.is_visible !== false;
      if (filter === 'published' && !isPublished) return false;
      if (filter === 'draft' && isPublished) return false;
      return post.title.toLowerCase().includes(text) || post.slug.toLowerCase().includes(text);
    });
  }, [posts, filter, search]);

  const message = list.error ? `Lỗi tải bài viết: ${list.error.message}` : !posts ? 'Đang tải danh sách bài viết...' : !visible.length ? 'Không có bài viết nào phù hợp.' : '';
  const filters: [Filter, string][] = [['all', `Tất cả (${posts?.length ?? 0})`], ['published', `Công khai (${published})`], ['draft', `Bản nháp (${(posts?.length ?? 0) - published})`]];

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div className="topbar-title">
          <h1><Icon name="edit" /> Quản Lý Blog &amp; Bài Viết (Editorial &amp; Announcements)</h1>
          <p>Đăng tải thông báo kỳ thi, lời giải bài tập, tin tức và tài liệu giải thuật theo chuẩn CodeProOJ.</p>
        </div>
        <button type="button" onClick={() => setEditing('new')} className="btn-top btn-top-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem' }}>Viết bài mới</button>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '.75rem' }}>
        <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
          {filters.map(([key, label]) => (
            <button key={key} type="button" className="btn-act" aria-pressed={filter === key} onClick={() => setFilter(key)}
              style={filter === key ? { background: 'var(--color-primary)', color: 'var(--color-on-primary)' } : undefined}>{label}</button>
          ))}
        </div>
        <input type="text" aria-label="Tìm kiếm theo tiêu đề hoặc slug" placeholder="Tìm kiếm theo tiêu đề hoặc slug..." value={search} onChange={event => setSearch(event.target.value)}
          style={{ background: 'var(--color-surface, var(--color-bg))', border: '1px solid var(--border-color, var(--color-border))', borderRadius: 8, color: 'var(--color-text, #fff)', padding: '.45rem .85rem', fontSize: '.85rem', width: 280, maxWidth: '100%', outline: 'none' }} />
      </div>
      <div className="panel-box">
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-tbl">
            <thead>
              <tr>
                <th style={{ width: 60 }}>#</th><th>Tiêu đề bài viết</th><th style={{ width: 180 }}>Slug / Đường dẫn</th><th style={{ width: 130 }}>Tác giả</th>
                <th style={{ width: 150 }}>Ngày đăng</th><th style={{ width: 130, textAlign: 'center', whiteSpace: 'nowrap' }}>Trạng thái</th><th style={{ width: 180, textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {message ? <tr><td colSpan={7} role={list.error ? 'alert' : undefined} style={{ textAlign: 'center', padding: '3rem', color: list.error ? 'var(--color-danger)' : 'var(--color-text-dim)' }}>{message}</td></tr>
                : visible.map((post, index) => <PostRow key={post.id} post={post} index={index} onEdit={() => setEditing(post)} onDeleted={list.reload} />)}
            </tbody>
          </table>
        </div>
      </div>
      {editing && <PostModal post={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); void list.reload(); }} />}
    </>
  );
}

export default function BlogAdmin() {
  return <AdminLayout active="/admin/blogs"><Blogs /></AdminLayout>;
}

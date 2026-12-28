import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { AdminHeader, EmptyRow, OrgAdminLayout } from '@/features/organization/OrgAdminLayout';
import { ModalActions, OrgModal } from '@/features/organization/OrgModal';
import { dateVi, orgApi, orgCss, orgPage, orgWrite, type Envelope, type Post } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Quản lý Blog Tổ chức | CodeProOJ', css: orgCss({ table: true, admin: true }) };

function CreatePostModal({ slug, onClose, onDone }: { slug: string; onClose: () => void; onDone: () => void }) {
  const [form, setForm] = useState({ title: '', summary: '', content: '', is_pinned: false });
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const ok = await orgWrite(orgApi(slug, 'blog/'), 'POST', form);
    setBusy(false);
    if (ok) { onClose(); onDone(); }
  };
  return (
    <OrgModal title="Viết Bài Đăng Mới" onClose={onClose} boxStyle={{ maxWidth: 650 }}>
      <form onSubmit={event => { event.preventDefault(); void submit(); }}>
        <div className="org-admin-form-group">
          <label className="org-admin-label" htmlFor="post_title">Tiêu đề bài viết *</label>
          <input type="text" id="post_title" className="org-admin-input" required placeholder="Nhập tiêu đề" value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} />
        </div>
        <div className="org-admin-form-group">
          <label className="org-admin-label" htmlFor="post_summary">Tóm tắt ngắn gọn</label>
          <input type="text" id="post_summary" className="org-admin-input" placeholder="Tóm tắt hiển thị trên card" value={form.summary} onChange={event => setForm({ ...form, summary: event.target.value })} />
        </div>
        <div className="org-admin-form-group">
          <label className="org-admin-label" htmlFor="post_content">Nội dung chi tiết *</label>
          <textarea id="post_content" className="org-admin-textarea" rows={6} required placeholder="Viết nội dung bài viết..." value={form.content} onChange={event => setForm({ ...form, content: event.target.value })} />
        </div>
        <div className="org-admin-form-group">
          <label style={{ display: 'flex', alignItems: 'center', gap: '.65rem', cursor: 'pointer', color: 'var(--color-text)', fontSize: '.88rem' }}>
            <input type="checkbox" checked={form.is_pinned} onChange={event => setForm({ ...form, is_pinned: event.target.checked })} style={{ width: 16, height: 16, accentColor: '#ef4444' }} />
            <span>Ghim lên đầu trang (Pinned Post)</span>
          </label>
        </div>
        <ModalActions onCancel={onClose} busy={busy} label="Đăng ngay" style={{ marginTop: '1.5rem' }} />
      </form>
    </OrgModal>
  );
}

function PostRow({ slug, post, onChange }: { slug: string; post: Post; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const remove = async () => {
    if (!confirm(t('Bạn có chắc chắn muốn xóa bài viết này?'))) return;
    setBusy(true);
    await orgWrite(orgApi(slug, `blog/${post.id}/`), 'DELETE');
    setBusy(false);
    onChange();
  };
  return (
    <tr>
      <td>
        <div style={{ fontWeight: 700, color: 'var(--color-text)' }} translate="no">{post.title}</div>
        <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)' }} translate="no">{post.summary || ''}</div>
      </td>
      <td style={{ color: 'var(--color-primary)', fontWeight: 600 }} translate="no">{post.author_display_name || post.author_username}</td>
      <td style={{ textAlign: 'center' }}>{post.is_pinned ? <span style={{ color: 'var(--color-danger)', fontWeight: 700 }}>Có</span> : <span style={{ color: 'var(--color-text-dim)' }}>—</span>}</td>
      <td style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '.84rem' }}>{dateVi(post.created_at)}</td>
      <td style={{ textAlign: 'right' }}>
        <a href={orgPage(slug, `blog/${post.id}`)} className="btn-org-outline" style={{ padding: '.3rem .65rem', fontSize: '.78rem', marginRight: '.35rem' }}>Xem</a>
        <button type="button" onClick={() => void remove()} disabled={busy} className="btn-org-outline" style={{ padding: '.3rem .65rem', fontSize: '.78rem', color: 'var(--color-danger)' }}>Xóa</button>
      </td>
    </tr>
  );
}

function Blog({ slug }: { slug: string }) {
  const [creating, setCreating] = useState(false);
  const list = useApi<Envelope<Post[]>>(orgApi(slug, 'blog/'));
  const posts = list.data?.data;
  return (
    <>
      <AdminHeader title="Quản Lý Bài Viết & Tin Tức Blog" description="Biên tập, ghim bài viết quan trọng và công bố tin tức tới cộng đồng.">
        <button type="button" onClick={() => setCreating(true)} className="btn-org-cta" style={{ fontSize: '.84rem' }}><Icon name="plus" /> Đăng bài viết mới</button>
      </AdminHeader>
      <div style={{ overflowX: 'auto' }}>
        <table className="table-custom" style={{ width: '100%' }}>
          <thead>
            <tr><th>Tiêu đề bài viết</th><th>Tác giả</th><th style={{ textAlign: 'center' }}>Ghim</th><th style={{ textAlign: 'center' }}>Ngày đăng</th><th style={{ textAlign: 'right' }}>Thao tác</th></tr>
          </thead>
          <tbody>
            {list.error ? <EmptyRow span={5} error>{list.error.message}</EmptyRow>
              : !posts ? <EmptyRow span={5}>Đang tải danh sách bài viết...</EmptyRow>
                : !posts.length ? <EmptyRow span={5}>Chưa có bài viết nào.</EmptyRow>
                  : posts.map(post => <PostRow key={post.id} slug={slug} post={post} onChange={() => void list.reload()} />)}
          </tbody>
        </table>
      </div>
      {creating && <CreatePostModal slug={slug} onClose={() => setCreating(false)} onDone={() => void list.reload()} />}
    </>
  );
}

export default function OrganizationAdminBlog() {
  return <OrgAdminLayout active="blog">{slug => <Blog slug={slug} />}</OrgAdminLayout>;
}

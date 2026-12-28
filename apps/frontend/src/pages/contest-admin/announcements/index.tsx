import { useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { ContestAdminLayout } from '@/features/contest-admin/ContestAdminLayout';
import { CA_CSS, caApi, useAction, type Envelope } from '@/features/contest-admin/model';
import { CaModal, MessageRow } from '@/features/contest-admin/ui';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Thông Báo Kỳ Thi | Contest Admin', css: CA_CSS };

interface Announcement { id: number; title: string; content: string; author: string; is_pinned: boolean; created_at: string }

function AnnouncementsContent({ contestKey }: { contestKey: string }) {
  const path = caApi(contestKey, '/announcements');
  const announcements = useApi<Envelope<Announcement[]>>(path);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', is_pinned: false });
  const { busy, run } = useAction();
  const list = announcements.data?.data;

  async function create(event: FormEvent) {
    event.preventDefault();
    if (await run('create', () => api(path, { method: 'POST', body: { title: form.title.trim(), content: form.content.trim(), is_pinned: form.is_pinned } }))) {
      setCreating(false);
      setForm({ title: '', content: '', is_pinned: false });
      void announcements.reload();
    }
  }

  async function remove(item: Announcement) {
    if (!confirm(t(`Bạn có chắc chắn muốn xóa thông báo "${item.title}"?`))) return;
    await run(`del-${item.id}`, () => api(path, { method: 'DELETE', body: { id: item.id } }));
    void announcements.reload();
  }

  return (
    <>
      <div className="ca-panel">
        <div className="ca-panel-header">
          <h3 className="ca-panel-title">Thông Báo Chính Thức Của Ban Tổ Chức</h3>
          <div>
            <button type="button" onClick={() => setCreating(true)} className="ca-btn ca-btn-primary"><Icon name="plus" /> Phát Hành Thông Báo</button>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="ca-table">
            <thead>
              <tr>
                <th>Tiêu Đề</th>
                <th>Nội Dung</th>
                <th style={{ textAlign: 'center' }}>Người Đăng</th>
                <th style={{ textAlign: 'center' }}>Ghim</th>
                <th style={{ textAlign: 'center' }}>Thời Điểm</th>
                <th style={{ textAlign: 'right' }}>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {!list ? <MessageRow cols={6} error={announcements.error}>Đang tải thông báo...</MessageRow>
                : !list.length ? <MessageRow cols={6}>Chưa có thông báo nào trong kỳ thi.</MessageRow>
                  : list.map(item => (
                    <tr key={item.id}>
                      <td><strong style={{ color: 'var(--color-text)' }} translate="no">{item.title}</strong></td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: 340, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={item.content} translate="no">{item.content}</td>
                      <td style={{ textAlign: 'center', color: 'var(--color-primary)', fontWeight: 600 }} translate="no">{item.author}</td>
                      <td style={{ textAlign: 'center' }}>
                        {item.is_pinned ? <span style={{ color: 'var(--color-danger)', fontWeight: 800 }}>Ghim</span> : <span style={{ color: 'var(--color-text-dim)' }}>—</span>}
                      </td>
                      <td style={{ textAlign: 'center', fontSize: '.78rem', color: 'var(--color-text-muted)' }}>{item.created_at}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button type="button" onClick={() => remove(item)} disabled={busy !== null} className="ca-btn ca-btn-danger" style={{ padding: '.25rem .55rem', fontSize: '.76rem' }}>Xóa</button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>

      {creating && (
        <CaModal title="Phát Hành Thông Báo Kỳ Thi" onClose={() => setCreating(false)}>
          <form onSubmit={create}>
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="new_ann_title">Tiêu đề thông báo *</label>
              <input type="text" id="new_ann_title" required className="ca-input" placeholder="Ví dụ: Đính chính testcase bài B..." value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="new_ann_content">Nội dung thông báo *</label>
              <textarea id="new_ann_content" required className="ca-textarea" rows={5} placeholder="Chi tiết thông báo tới toàn thể thí sinh..." value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} />
            </div>
            <div className="ca-form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '.6rem', cursor: 'pointer' }}>
                <input type="checkbox" style={{ width: 16, height: 16 }} checked={form.is_pinned} onChange={e => setForm({ ...form, is_pinned: e.target.checked })} />
                <span style={{ fontSize: '.88rem', color: 'var(--color-text)' }}>Ghim thông báo lên đầu trang</span>
              </label>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem', marginTop: '1.5rem' }}>
              <button type="button" onClick={() => setCreating(false)} className="ca-btn ca-btn-secondary">Hủy</button>
              <button type="submit" className="ca-btn ca-btn-primary" disabled={busy !== null}>{busy ? 'Đang gửi...' : 'Phát hành ngay'}</button>
            </div>
          </form>
        </CaModal>
      )}
    </>
  );
}

export default function ContestAnnouncements() {
  return (
    <ContestAdminLayout active="announcements" title="Thông Báo Kỳ Thi" subtitle={key => `Phát hành thông báo khẩn và cập nhật kỳ thi ${key}`}>
      {key => <AnnouncementsContent contestKey={key} />}
    </ContestAdminLayout>
  );
}

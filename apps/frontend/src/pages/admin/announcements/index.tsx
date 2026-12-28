import { useEffect, useState, type FormEvent } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { postSystem, type SystemState } from '@/features/admin-system/model';
import { useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Quản Lý Thông Báo Hệ Thống | CodeProOJ Admin',
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/admin/dashboard.css',
    '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

function AnnouncementForm() {
  const system = useApi<{ data: SystemState }>('/api/v2/admin/system');
  const [message, setMessage] = useState('');
  const [active, setActive] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!system.data) return;
    setMessage(system.data.data.global_announcement || '');
    setActive(Boolean(system.data.data.announcement_active));
  }, [system.data]);

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await postSystem({ action: 'set_announcement', message, active });
      alert(result.data.message || t('Đã lưu thông báo!'));
      void system.reload();
    } catch (error) {
      alert(`${t('Lỗi')}: ${(error as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="panel-box" style={{ marginBottom: '1.5rem' }}>
        <div className="panel-hdr"><h3><Icon name="bell" /> Cấu hình Banner Thông Báo Hiện Tại</h3></div>
        <div className="panel-bdy">
          {system.error && <p role="alert" style={{ color: 'var(--color-danger)', marginTop: 0 }}>{`⚠ ${system.error.message}`}</p>}
          <form onSubmit={save}>
            <div style={{ marginBottom: '1.25rem' }}>
              <label htmlFor="annMessage" style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-secondary)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.4rem' }}>Nội dung thông báo toàn trang</label>
              <textarea id="annMessage" rows={4} value={message} onChange={event => setMessage(event.target.value)} disabled={system.loading && !system.data}
                style={{ width: '100%', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '0.75rem 1rem', color: 'var(--color-text)', fontSize: '0.95rem', lineHeight: 1.5, outline: 'none' }}
                placeholder="Ví dụ: Chào mừng kỳ thi HSG Tin 2026! Cụm máy chấm đã được nâng cấp..." />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
                <input type="checkbox" checked={active} onChange={event => setActive(event.target.checked)} style={{ width: 18, height: 18 }} />
                Bật hiển thị thanh thông báo trên đỉnh website
              </label>
              <button type="submit" className="btn-top btn-top-primary" style={{ padding: '0.75rem 1.75rem' }} disabled={saving || !system.data}>
                {saving ? '⏳ Đang lưu...' : 'Lưu & Phát thông báo ngay'}
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="panel-box">
        <div className="panel-hdr"><h3>Xem trước giao diện người dùng (Live Preview)</h3></div>
        <div className="panel-bdy">
          <div style={{ background: 'color-mix(in srgb, var(--color-primary) 15%, transparent)', border: '1px solid color-mix(in srgb, var(--color-primary) 30%, transparent)', padding: '1rem 1.25rem', borderRadius: 8, color: 'var(--color-primary)', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.75rem', opacity: active ? 1 : 0.4 }}>
            <span><Icon name="bell" /> </span>
            <span>{message || 'Chưa có thông báo nào được đặt.'}</span>
          </div>
        </div>
      </div>
    </>
  );
}

export default function Announcements() {
  return (
    <AdminLayout active="/admin/announcements">
      <div className="admin-topbar">
        <div className="topbar-title">
          <h1>Quản Lý Thông Báo Toàn Sàn (Global Announcements)</h1>
          <p>Phát thông báo khẩn cấp, lịch thi đấu, hoặc bảo trì hiển thị trên trang chủ và tất cả người dùng.</p>
        </div>
      </div>
      <AnnouncementForm />
    </AdminLayout>
  );
}

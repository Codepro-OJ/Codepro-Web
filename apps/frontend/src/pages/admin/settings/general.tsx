import { useEffect, useState, type ReactNode } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { isWorkerUp, type JudgeWorker } from '@/features/admin-system/model';
import { useSystem } from '@/features/admin-system/useSystem';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Cấu Hình Hệ Thống & Bảo Trì | CodeProOJ Admin',
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/admin/dashboard.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

const ROW = { display: 'flex', justifyContent: 'space-between', padding: '.5rem 0', borderBottom: '1px solid var(--color-border-subtle)', fontSize: '.85rem' };

function Health({ label, ok, children }: { label: string; ok: boolean | null; children: ReactNode }) {
  const color = ok === null ? 'var(--color-text-muted)' : ok ? 'var(--color-success)' : 'var(--color-danger)';
  return (
    <div style={ROW}>
      <span style={{ color: 'var(--color-text-secondary)' }}>{label}</span>
      <span style={{ color, fontWeight: 700 }}>{children}</span>
    </div>
  );
}

/** Live checks instead of the old fixed "7 workers online" text. */
function Diagnostics({ backendOk }: { backendOk: boolean | null }) {
  const workers = useApi<{ workers: JudgeWorker[] }>('/api/v1/admin/judge/workers');
  const database = useApi('/api/v2/admin/system/metrics');
  const online = workers.data?.workers.filter(isWorkerUp).length;
  return (
    <div className="panel-box">
      <div className="panel-hdr"><h3><span>📡</span> Chẩn Đoán Dịch Vụ Hạ Tầng (Diagnostics)</h3></div>
      <div className="panel-bdy" style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
        <Health label="Django REST Backend (:8000)" ok={backendOk}>{backendOk === null ? '● ĐANG KIỂM TRA' : backendOk ? '● HOẠT ĐỘNG' : '● LỖI KẾT NỐI'}</Health>
        <Health label="Judge Server Cluster (:9999)" ok={workers.error ? false : workers.data ? online! > 0 : null}>
          {workers.error ? '● KHÔNG KẾT NỐI' : workers.data ? `● ${online}/${workers.data.workers.length} WORKERS ONLINE` : '● ĐANG KIỂM TRA'}
        </Health>
        <Health label="Node Web Gateway (:8888)" ok>● Hoạt động</Health>
        <Health label="Cơ sở dữ liệu SQLite / PostgreSQL" ok={database.error ? false : database.data ? true : null}>
          {database.error ? '● LỖI KẾT NỐI' : database.data ? '● KẾT NỐI TỐT' : '● ĐANG KIỂM TRA'}
        </Health>
        <div style={{ ...ROW, borderBottom: 'none' }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>Lá Chắn WAF &amp; Anti-DDoS</span>
          <a href="/admin/security" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 700 }}><Icon name="shield" /> VÀO TRUNG TÂM BẢO MẬT &rarr;</a>
        </div>
      </div>
    </div>
  );
}

export default function GeneralSettings() {
  return (
    <AdminLayout active="/admin/settings">
      <Settings />
    </AdminLayout>
  );
}

function Settings() {
  const { state, error, busy, run } = useSystem();
  const [text, setText] = useState('');
  const [active, setActive] = useState(true);
  useEffect(() => {
    if (!state) return;
    setText(state.global_announcement || '');
    setActive(state.announcement_active !== false);
  }, [state]);

  const announcing = state?.announcement_active !== false;
  const maintenance = Boolean(state?.maintenance_mode);
  const field = { width: '100%', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 8, color: 'var(--color-text)', padding: '.65rem', fontSize: '.88rem', boxSizing: 'border-box', outline: 'none' } as const;

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div className="topbar-title">
          <h1><Icon name="settings" /> Cấu Hình Hệ Thống &amp; Vận Hành Toàn Sàn</h1>
          <p>Điều khiển chế độ bảo trì, phát sóng thông báo toàn hệ thống và dọn sạch bộ nhớ đệm cache.</p>
        </div>
      </div>
      {error && <p role="alert" style={{ color: 'var(--color-danger)' }}>{`⚠ ${error.message}`}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        <div className="panel-box">
          <div className="panel-hdr">
            <h3><span><Icon name="bell" /> </span> Thông Báo Toàn Sàn (Global Banner)</h3>
            {state && <span className={`badge-v ${announcing ? 'bv-AC' : 'bv-WA'}`}>{announcing ? 'ĐANG PHÁT' : 'ĐÃ TẮT'}</span>}
          </div>
          <div className="panel-bdy" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label htmlFor="settAnnounceText" style={{ display: 'block', fontSize: '.82rem', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '.4rem' }}>Nội dung hiển thị trên đầu trang:</label>
              <textarea id="settAnnounceText" rows={4} style={field} value={text} onChange={event => setText(event.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
              <input type="checkbox" id="settAnnounceActive" checked={active} onChange={event => setActive(event.target.checked)} />
              <label htmlFor="settAnnounceActive" style={{ fontSize: '.85rem', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>Hiển thị thông báo trên tất cả các trang người dùng</label>
            </div>
            <button type="button" className="btn-top btn-top-primary" style={{ alignSelf: 'flex-start', padding: '.5rem 1.25rem' }} disabled={!state || busy !== null}
              onClick={() => run({ action: 'set_announcement', message: text.trim(), active })}>
              {busy === 'set_announcement' ? '⏳ Đang lưu...' : 'Lưu & Cập Nhật Thông Báo'}
            </button>
          </div>
        </div>

        <div className="panel-box">
          <div className="panel-hdr">
            <h3><Icon name="shield" /> Chế Độ Bảo Trì Hệ Thống (Maintenance)</h3>
            {state && <span className={`badge-v ${maintenance ? 'bv-WA' : 'bv-AC'}`}>{maintenance ? 'BẢO TRÌ' : 'HOẠT ĐỘNG'}</span>}
          </div>
          <div className="panel-bdy" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ fontSize: '.85rem', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
              Khi bật chế độ bảo trì, các thí sinh không có quyền quản trị sẽ thấy thông báo tạm ngưng nộp bài và làm bài thi để hệ thống nâng cấp.
            </div>
            <div style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)', borderRadius: 8, padding: '1rem' }}>
              <div style={{ fontWeight: 700, color: 'var(--color-text)', marginBottom: '.25rem' }}>Trạng thái hiện tại:</div>
              <div role="status" style={{ fontSize: '.85rem', color: !state ? 'var(--color-text-muted)' : maintenance ? 'var(--color-danger)' : 'var(--color-success)' }}>
                {!state ? 'Đang tải...' : maintenance ? '⚠ Đang bật chế độ bảo trì: Người dùng thường không thể nộp bài.' : '✓ Hệ thống đang phục vụ bình thường.'}
              </div>
            </div>
            <button type="button" className="btn-top btn-top-primary" style={{ background: maintenance ? '#065f46' : '#ef4444', alignSelf: 'flex-start', padding: '.5rem 1.25rem' }} disabled={!state || busy !== null}
              onClick={() => run({ action: 'toggle_maintenance', enabled: !maintenance }, `Bạn có chắc chắn muốn ${maintenance ? 'TẮT bảo trì' : 'BẬT bảo trì'}?`)}>
              {busy === 'toggle_maintenance' ? '⏳ Đang xử lý...' : maintenance ? 'Tắt Bảo Trì (Mở Lại Sàn)' : 'Bật Chế Độ Bảo Trì'}
            </button>
          </div>
        </div>

        <div className="panel-box">
          <div className="panel-hdr"><h3><span>🧹</span> Dọn Dẹp Bộ Nhớ Đệm (Cache &amp; Queue)</h3></div>
          <div className="panel-bdy" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ fontSize: '.85rem', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
              Xóa sạch các khóa lưu cache trong bộ nhớ và làm sạch hàng đợi bài nộp kẹt để đồng bộ lại dữ liệu mới nhất.
            </div>
            <div style={{ display: 'flex', gap: '.75rem' }}>
              <button type="button" className="btn-top btn-top-secondary" style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)', borderColor: 'var(--color-primary)' }} disabled={busy !== null}
                onClick={() => run({ action: 'flush_cache' }, 'Bạn có chắc muốn dọn sạch cache hệ thống?')}>
                {busy === 'flush_cache' ? '⏳ Đang dọn...' : 'Xóa Cache Hệ Thống'}
              </button>
            </div>
          </div>
        </div>

        <Diagnostics backendOk={error ? false : state ? true : null} />
      </div>
    </>
  );
}

import { useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { CaModal, MessageRow } from '@/features/contest-admin/ui';
import { adminHref, useAction, type ContestStatus, type Envelope } from '@/features/contest-admin/model';
import { api, useApi } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Khu Vực Quản Trị Kỳ Thi | CodeProOJ',
  css: [
    '/frontend/css/global/theme.css', '/frontend/css/global/icons.css',
    '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
    '/frontend/css/global/common.css', '/frontend/css/global/icons.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/contest-admin/contest-admin.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
    '/frontend/css/pages/contest-admin-layout.css',
  ],
};

interface ContestRow {
  id: number; key: string; name: string; format: string; status: ContestStatus;
  start_time: string; is_visible: boolean; display_target: 'both' | 'web' | 'client';
  problems_count: number; participants_count: number; submissions_count: number;
}

const TARGETS: Record<string, string> = { both: 'Web + client', web: 'Chỉ web', client: 'Chỉ client' };
const BADGE: Record<ContestStatus, string> = { RUNNING: 'ca-badge-running', UPCOMING: 'ca-badge-upcoming', FINISHED: 'ca-badge-finished' };

function CreateContestModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ key: '', format: 'icpc', name: '', description: '', duration: '10800', rated: 'true', display_target: 'both' });
  const { busy, run } = useAction();
  const set = (field: keyof typeof form) => (event: { target: { value: string } }) => setForm({ ...form, [field]: event.target.value });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const key = form.key.trim();
    const created = await run('create', () => api(`/api/v1/contest-admin/contests`, {
      method: 'POST',
      body: {
        key, name: form.name.trim(), format: form.format, description: form.description.trim(),
        time_limit: parseInt(form.duration, 10) || 10800, is_rated: form.rated === 'true', display_target: form.display_target,
      },
    }));
    if (created) location.href = adminHref(key, 'dashboard');
  }

  return (
    <CaModal title="Tạo Kỳ Thi Mới" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="ca-grid-2">
          <div className="ca-form-group">
            <label className="ca-form-label" htmlFor="new_c_key">Mã Kỳ Thi (Key / ID) *</label>
            <input type="text" id="new_c_key" required className="ca-input" placeholder="VD: HSG_TIN_2026" style={{ fontFamily: 'monospace' }} value={form.key} onChange={set('key')} />
          </div>
          <div className="ca-form-group">
            <label className="ca-form-label" htmlFor="new_c_format">Thể Thức Chấm *</label>
            <select id="new_c_format" className="ca-select" value={form.format} onChange={set('format')}>
              <option value="icpc">ICPC (Phạt thời gian)</option>
              <option value="ioi">IOI (Điểm từng phần)</option>
              <option value="atcoder">AtCoder</option>
            </select>
          </div>
        </div>
        <div className="ca-form-group">
          <label className="ca-form-label" htmlFor="new_c_name">Tên Kỳ Thi *</label>
          <input type="text" id="new_c_name" required className="ca-input" placeholder="Ví dụ: Kỳ Thi Học Sinh Giỏi Tin Học 2026" value={form.name} onChange={set('name')} />
        </div>
        <div className="ca-form-group">
          <label className="ca-form-label" htmlFor="new_c_desc">Mô Tả Kỳ Thi</label>
          <textarea id="new_c_desc" className="ca-textarea" rows={3} placeholder="Mô tả nội dung, quy định, đối tượng tham gia..." value={form.description} onChange={set('description')} />
        </div>
        <div className="ca-grid-2">
          <div className="ca-form-group">
            <label className="ca-form-label" htmlFor="new_c_duration">Thời Gian Làm Bài (giây)</label>
            <input type="number" id="new_c_duration" className="ca-input" min={600} step={300} value={form.duration} onChange={set('duration')} />
            <small style={{ color: 'var(--color-text-dim)', fontSize: '.72rem' }}>10800s = 3 tiếng</small>
          </div>
          <div className="ca-form-group">
            <label className="ca-form-label" htmlFor="new_c_rated">Tính Rating</label>
            <select id="new_c_rated" className="ca-select" value={form.rated} onChange={set('rated')}>
              <option value="true">Có tính Rating</option>
              <option value="false">Không tính (Unrated)</option>
            </select>
          </div>
        </div>
        <div className="ca-form-group" style={{ marginTop: '1rem' }}>
          <label className="ca-form-label" htmlFor="new_c_display_target">Nơi hiển thị cuộc thi</label>
          <select id="new_c_display_target" className="ca-select" value={form.display_target} onChange={set('display_target')}>
            <option value="both">Trên web và client</option>
            <option value="web">Chỉ trên web</option>
            <option value="client">Chỉ trên client</option>
          </select>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem', marginTop: '1.5rem' }}>
          <button type="button" onClick={onClose} className="ca-btn ca-btn-secondary">Hủy</button>
          <button type="submit" className="ca-btn ca-btn-primary" disabled={busy !== null}>{busy ? 'Đang tạo...' : 'Tạo kỳ thi'}</button>
        </div>
      </form>
    </CaModal>
  );
}

export default function ContestAdminPortal() {
  const [creating, setCreating] = useState(false);
  const list = useApi<Envelope<ContestRow[]>>('/api/v1/contest-admin/contests');
  const contests = list.data?.data;

  return (
    <>
      <Navbar />
      <main className="container-wide" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-text)', margin: 0, display: 'flex', alignItems: 'center', gap: '.75rem' }}>
              <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true"><rect width="36" height="36" rx="8" fill="#3B82F6" /><path d="M12 12L7 20L12 28M24 12L29 20L24 28M19 10L17 30" stroke="white" strokeWidth="2.5" strokeLinecap="round" /></svg>
              Trung Tâm Quản Trị Kỳ Thi
            </h1>
            <p style={{ color: 'var(--ca-text-muted)', fontSize: '.88rem', marginTop: 4 }}>
              Chọn kỳ thi để vào hệ thống điều hành chuyên biệt (Dashboard, Bài tập, Thí sinh, Bảng điểm, Rejudge, Jury).
            </p>
          </div>
          <div>
            <button type="button" onClick={() => setCreating(true)} className="ca-btn ca-btn-primary" style={{ padding: '.6rem 1.25rem' }}>
              <Icon name="plus" /> Tạo kỳ thi mới
            </button>
          </div>
        </div>

        <div className="ca-panel">
          <div className="ca-panel-header">
            <h3 className="ca-panel-title">Danh Sách Kỳ Thi Trong Hệ Thống</h3>
            <span style={{ fontSize: '.8rem', color: 'var(--color-text-muted)', fontWeight: 700 }}>{contests ? `${contests.length} kỳ thi` : list.error ? '' : 'Đang tải...'}</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="ca-table">
              <thead>
                <tr>
                  <th style={{ width: 140 }}>Mã Kỳ Thi</th>
                  <th>Tên Cuộc Thi</th>
                  <th style={{ textAlign: 'center' }}>Thể Thức</th>
                  <th style={{ textAlign: 'center' }}>Trạng Thái</th>
                  <th style={{ textAlign: 'center' }}>Số Bài</th>
                  <th style={{ textAlign: 'center' }}>Thí Sinh</th>
                  <th style={{ textAlign: 'center' }}>Bài Nộp</th>
                  <th style={{ textAlign: 'right' }}>Thao Tác</th>
                </tr>
              </thead>
              <tbody>
                {!contests ? <MessageRow cols={8} padding="3rem" error={list.error}>Đang tải danh sách kỳ thi...</MessageRow>
                  : !contests.length ? <MessageRow cols={8} padding="3rem">Chưa có kỳ thi nào trong hệ thống.</MessageRow>
                    : contests.map(contest => (
                      <tr key={contest.id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--color-primary)' }} translate="no">{contest.key}</td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--color-text)' }} translate="no">{contest.name}</div>
                          <div style={{ fontSize: '.74rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{`Bắt đầu: ${formatDate(contest.start_time)}`}</div>
                          <div style={{ fontSize: '.74rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{`${TARGETS[contest.display_target] || 'Web + client'}${contest.is_visible ? '' : ' · Bản nháp'}`}</div>
                        </td>
                        <td style={{ textAlign: 'center', textTransform: 'uppercase', fontWeight: 700, color: 'var(--color-accent)', fontSize: '.78rem' }}>{contest.format}</td>
                        <td style={{ textAlign: 'center' }}><span className={`ca-badge ${BADGE[contest.status]}`}>{contest.status}</span></td>
                        <td style={{ textAlign: 'center', fontWeight: 700 }}>{contest.problems_count}</td>
                        <td style={{ textAlign: 'center', fontWeight: 700 }}>{contest.participants_count}</td>
                        <td style={{ textAlign: 'center', fontWeight: 700 }}>{contest.submissions_count}</td>
                        <td style={{ textAlign: 'right' }}>
                          <a href={adminHref(contest.key, 'dashboard')} className="ca-btn ca-btn-primary" style={{ padding: '.35rem .75rem', fontSize: '.78rem' }}>Quản trị →</a>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      {creating && <CreateContestModal onClose={() => setCreating(false)} />}
    </>
  );
}

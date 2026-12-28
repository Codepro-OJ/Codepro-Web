import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { AdminHeader, EmptyRow, OrgAdminLayout } from '@/features/organization/OrgAdminLayout';
import { ModalActions, OrgModal } from '@/features/organization/OrgModal';
import { DIFFICULTY_STYLE, orgApi, orgCss, orgWrite, type Envelope, type OrgProblem } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Quản lý Bài tập Tổ chức | CodeProOJ', css: orgCss({ table: true, admin: true }) };

const tab = { padding: '.4rem .9rem', fontSize: '.82rem' };
const scope = { fontSize: '.74rem', fontWeight: 700, padding: '.2rem .55rem', borderRadius: 6 };
const EMPTY = { code: '', name: '', difficulty: 'medium', points: '100', time: '1.0', description: '' };

function AddProblemModal({ slug, onClose, onDone }: { slug: string; onClose: () => void; onDone: () => void }) {
  const [mode, setMode] = useState<'existing' | 'new'>('existing');
  const [code, setCode] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const available = useApi<Envelope<{ code: string; name: string; points: number }[]>>(orgApi(slug, 'problems/?available=1'));
  const options = available.data?.data;
  const set = (field: keyof typeof EMPTY) => (event: { target: { value: string } }) => setForm(previous => ({ ...previous, [field]: event.target.value }));

  const send = async (body: unknown) => {
    setBusy(true);
    const ok = await orgWrite(orgApi(slug, 'problems/'), 'POST', body);
    setBusy(false);
    if (ok) { onClose(); onDone(); }
  };
  const link = () => {
    if (!code.trim()) return alert(t('Vui lòng nhập hoặc chọn mã bài tập!'));
    void send({ code: code.trim() });
  };
  const create = () => {
    const newCode = form.code.trim().toUpperCase();
    const name = form.name.trim();
    if (!newCode || !name) return alert(t('Vui lòng nhập đầy đủ mã và tên bài tập!'));
    void send({ code: newCode, name, difficulty: form.difficulty, points: parseFloat(form.points) || 100, time_limit: parseFloat(form.time) || 1.0, description: form.description.trim(), is_new: true });
  };

  return (
    <OrgModal title="Thêm Bài Tập Cho Tổ Chức" onClose={onClose} boxStyle={{ maxWidth: 580 }}>
      <div role="group" aria-label="Chế độ" style={{ display: 'flex', gap: '.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '.75rem' }}>
        <button type="button" aria-pressed={mode === 'existing'} onClick={() => setMode('existing')} className={mode === 'existing' ? 'btn-org-cta' : 'btn-org-outline'} style={tab}>Chọn bài có sẵn</button>
        <button type="button" aria-pressed={mode === 'new'} onClick={() => setMode('new')} className={mode === 'new' ? 'btn-org-cta' : 'btn-org-outline'} style={tab}>Tạo bài tập nội bộ mới</button>
      </div>
      {mode === 'existing' ? (
        <form onSubmit={event => { event.preventDefault(); link(); }}>
          <div className="org-admin-form-group">
            <label className="org-admin-label" htmlFor="select_available_prob">Chọn bài tập từ ngân hàng đề:</label>
            <select id="select_available_prob" className="org-admin-input" value="" onChange={event => { if (event.target.value) setCode(event.target.value); }}>
              <option value="">{available.error ? 'Nhập trực tiếp mã bài tập bên dưới' : !options ? '-- Đang tải danh sách bài tập --'
                : options.length ? '-- Chọn bài tập để gán nhanh --' : 'Không có bài tập mới trong ngân hàng đề'}</option>
              {options?.map(problem => <option key={problem.code} value={problem.code} translate="no">{`${problem.code} - ${problem.name} (${problem.points}đ)`}</option>)}
            </select>
          </div>
          <div className="org-admin-form-group">
            <label className="org-admin-label" htmlFor="link_prob_code">Hoặc nhập trực tiếp Mã bài tập (Problem Code) *</label>
            <input type="text" id="link_prob_code" className="org-admin-input" placeholder="Ví dụ: APLUS, SUMA, KNAPSACK..." value={code} onChange={event => setCode(event.target.value)} />
          </div>
          <div style={{ marginBottom: '1.25rem', padding: '.75rem 1rem', background: 'color-mix(in srgb, var(--color-primary) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--color-primary) 25%, transparent)', borderRadius: 8 }}>
            <div style={{ color: 'var(--color-primary)', fontWeight: 700, fontSize: '.84rem' }}>Bài tập từ hệ thống chung:</div>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '.78rem', marginTop: 2 }}>Bài tập này sẽ được đưa vào danh mục bài tập chuyên đề để thành viên tổ chức tiện ôn luyện.</div>
          </div>
          <ModalActions onCancel={onClose} busy={busy} label="Gán vào tổ chức" />
        </form>
      ) : (
        <form onSubmit={event => { event.preventDefault(); create(); }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
            <div className="org-admin-form-group">
              <label className="org-admin-label" htmlFor="new_prob_code">Mã bài (Code) *</label>
              <input type="text" id="new_prob_code" required className="org-admin-input" placeholder="VD: INT_01" style={{ fontFamily: 'monospace', textTransform: 'uppercase' }} value={form.code} onChange={set('code')} />
            </div>
            <div className="org-admin-form-group">
              <label className="org-admin-label" htmlFor="new_prob_name">Tên bài tập *</label>
              <input type="text" id="new_prob_name" required className="org-admin-input" placeholder="Ví dụ: Tổng hai số nguyên tố" value={form.name} onChange={set('name')} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '.75rem' }}>
            <div className="org-admin-form-group">
              <label className="org-admin-label" htmlFor="new_prob_diff">Độ khó</label>
              <select id="new_prob_diff" className="org-admin-input" value={form.difficulty} onChange={set('difficulty')}>
                <option value="easy">Easy (Dễ)</option><option value="medium">Medium (Trung bình)</option><option value="hard">Hard (Khó)</option>
              </select>
            </div>
            <div className="org-admin-form-group">
              <label className="org-admin-label" htmlFor="new_prob_points">Điểm số</label>
              <input type="number" id="new_prob_points" className="org-admin-input" min="10" max="1000" value={form.points} onChange={set('points')} />
            </div>
            <div className="org-admin-form-group">
              <label className="org-admin-label" htmlFor="new_prob_time">Giới hạn thời gian (s)</label>
              <input type="number" step="0.1" id="new_prob_time" className="org-admin-input" min="0.1" max="10.0" value={form.time} onChange={set('time')} />
            </div>
          </div>
          <div className="org-admin-form-group">
            <label className="org-admin-label" htmlFor="new_prob_desc">Đề bài &amp; Mô tả chi tiết (Markdown)</label>
            <textarea id="new_prob_desc" className="org-admin-input" style={{ height: 90 }} placeholder="Nhập tóm tắt đề bài, dữ liệu vào, dữ liệu ra..." value={form.description} onChange={set('description')} />
          </div>
          <div style={{ marginBottom: '1.25rem', padding: '.75rem 1rem', background: 'rgba(16,185,129,.1)', border: '1px solid rgba(16,185,129,.25)', borderRadius: 8 }}>
            <div style={{ color: 'var(--color-success)', fontWeight: 700, fontSize: '.84rem' }}>Bài tập Nội bộ Tổ chức:</div>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '.78rem', marginTop: 2 }}>Bài tập tạo ra chỉ hiển thị và mở quyền nộp bài cho các thành viên trong tổ chức này. Không xuất hiện trên trang bài tập công khai toàn hệ thống.</div>
          </div>
          <ModalActions onCancel={onClose} busy={busy} label="Tạo bài tập nội bộ" submitStyle={{ background: '#10b981' }} />
        </form>
      )}
    </OrgModal>
  );
}

function ProblemRow({ slug, problem, onChange }: { slug: string; problem: OrgProblem; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const href = `/problem?code=${encodeURIComponent(problem.code)}`;
  const unlink = async () => {
    if (!confirm(t(`Bạn có chắc chắn muốn gỡ bài tập "${problem.code} - ${problem.name}" khỏi tổ chức không?`))) return;
    setBusy(true);
    if (await orgWrite(orgApi(slug, 'problems/'), 'DELETE', { code: problem.code })) onChange();
    setBusy(false);
  };
  return (
    <tr>
      <td style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--color-primary)' }} translate="no">{problem.code}</td>
      <td><a href={href} style={{ fontWeight: 700, color: 'var(--color-text)', textDecoration: 'none' }} translate="no">{problem.name}</a></td>
      <td style={{ textAlign: 'center' }}>
        {problem.is_internal
          ? <span style={{ ...scope, background: 'color-mix(in srgb, var(--color-accent) 18%, transparent)', color: 'var(--color-accent)', border: '1px solid color-mix(in srgb, var(--color-accent) 30%, transparent)' }}>Nội bộ</span>
          : <span style={{ ...scope, background: 'color-mix(in srgb, var(--color-primary) 15%, transparent)', color: 'var(--color-primary)', border: '1px solid color-mix(in srgb, var(--color-primary) 25%, transparent)' }}>Toàn hệ thống</span>}
      </td>
      <td style={{ textAlign: 'center' }}><span style={{ fontSize: '.76rem', fontWeight: 700, padding: '.2rem .6rem', borderRadius: 6, ...DIFFICULTY_STYLE[problem.difficulty] }}>{problem.difficulty}</span></td>
      <td style={{ textAlign: 'center', fontWeight: 700 }}>{problem.points}</td>
      <td style={{ textAlign: 'center', fontWeight: 700 }}>{problem.solved_count}</td>
      <td style={{ textAlign: 'right' }}>
        <a href={href} className="btn-org-outline" style={{ padding: '.3rem .65rem', fontSize: '.78rem', marginRight: '.35rem' }}>Xem</a>
        <button type="button" onClick={() => void unlink()} disabled={busy} className="btn-org-outline" style={{ padding: '.3rem .65rem', fontSize: '.78rem', color: 'var(--color-danger)', borderColor: 'rgba(239,68,68,.3)' }}>Gỡ</button>
      </td>
    </tr>
  );
}

function Problems({ slug }: { slug: string }) {
  const [adding, setAdding] = useState(false);
  const list = useApi<Envelope<OrgProblem[]>>(orgApi(slug, 'problems/'));
  const problems = list.data?.data;
  return (
    <>
      <AdminHeader title="Gán & Quản Lý Bài Tập Tổ Chức" description="Tạo bài tập nội bộ riêng cho tổ chức hoặc liên kết bài tập từ ngân hàng đề CodeProOJ.">
        <button type="button" onClick={() => setAdding(true)} className="btn-org-cta" style={{ fontSize: '.84rem' }}><Icon name="plus" /> Thêm bài tập</button>
      </AdminHeader>
      <div style={{ overflowX: 'auto' }}>
        <table className="table-custom" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: 110 }}>Mã bài</th><th>Tên bài tập</th><th style={{ textAlign: 'center' }}>Phạm vi</th><th style={{ textAlign: 'center' }}>Độ khó</th>
              <th style={{ textAlign: 'center' }}>Điểm</th><th style={{ textAlign: 'center' }}>Đã giải</th><th style={{ textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {list.error ? <EmptyRow span={7} error>{list.error.message}</EmptyRow>
              : !problems ? <EmptyRow span={7}>Đang tải danh sách bài tập...</EmptyRow>
                : !problems.length ? <EmptyRow span={7}>Chưa gán bài tập nào cho tổ chức.</EmptyRow>
                  : problems.map(problem => <ProblemRow key={problem.code} slug={slug} problem={problem} onChange={() => void list.reload()} />)}
          </tbody>
        </table>
      </div>
      {adding && <AddProblemModal slug={slug} onClose={() => setAdding(false)} onDone={() => void list.reload()} />}
    </>
  );
}

export default function OrganizationAdminProblems() {
  return <OrgAdminLayout active="problems">{slug => <Problems slug={slug} />}</OrgAdminLayout>;
}

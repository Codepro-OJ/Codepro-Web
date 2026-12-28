import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { AdminHeader, EmptyRow, OrgAdminLayout } from '@/features/organization/OrgAdminLayout';
import { ModalActions, OrgModal } from '@/features/organization/OrgModal';
import { orgApi, orgCss, orgWrite, type ContestsResponse, type Envelope, type OrgContest } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Quản lý Cuộc thi Tổ chức | CodeProOJ', css: orgCss({ table: true, admin: true }) };

const STATUS_STYLE: Record<string, { background: string; color: string }> = {
  RUNNING: { background: 'rgba(16,185,129,.15)', color: 'var(--color-success)' },
  UPCOMING: { background: 'rgba(59,130,246,.15)', color: 'var(--color-primary)' },
  FINISHED: { background: 'rgba(148,163,184,.15)', color: 'var(--color-text-muted)' },
};
const tab = { padding: '.4rem .9rem', fontSize: '.82rem' };
const hint = (color: string, background: string, border: string, title: string, text: string) => (
  <div style={{ marginBottom: '1.25rem', padding: '.75rem 1rem', background, border: `1px solid ${border}`, borderRadius: 8 }}>
    <div style={{ color, fontWeight: 700, fontSize: '.84rem' }}>{title}</div>
    <div style={{ color: 'var(--color-text-muted)', fontSize: '.78rem', marginTop: 2 }}>{text}</div>
  </div>
);

function LinkContestModal({ slug, onClose, onDone }: { slug: string; onClose: () => void; onDone: () => void }) {
  const [mode, setMode] = useState<'existing' | 'new'>('existing');
  const [key, setKey] = useState('');
  const [form, setForm] = useState({ name: '', format: 'icpc', rated: 'false', description: '' });
  const [busy, setBusy] = useState(false);
  const available = useApi<Envelope<{ key: string; name: string; format?: string }[]>>(orgApi(slug, 'contests/?available=1'));
  const options = available.data?.data;

  const send = async (body: unknown) => {
    setBusy(true);
    const ok = await orgWrite(orgApi(slug, 'contests/'), 'POST', body);
    setBusy(false);
    if (ok) { onClose(); onDone(); }
  };
  const linkExisting = () => {
    if (!key.trim()) return alert(t('Vui lòng chọn hoặc nhập mã cuộc thi.'));
    void send({ contest_key: key.trim() });
  };

  return (
    <OrgModal title="Gán / Tạo Cuộc Thi Cho Tổ Chức" onClose={onClose} boxStyle={{ maxWidth: 560 }}>
      <div role="group" aria-label="Chế độ" style={{ display: 'flex', gap: '.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '.75rem' }}>
        <button type="button" aria-pressed={mode === 'existing'} onClick={() => setMode('existing')} className={mode === 'existing' ? 'btn-org-cta' : 'btn-org-outline'} style={tab}>Chọn kỳ thi có sẵn</button>
        <button type="button" aria-pressed={mode === 'new'} onClick={() => setMode('new')} className={mode === 'new' ? 'btn-org-cta' : 'btn-org-outline'} style={tab}>Tạo kỳ thi nội bộ mới</button>
      </div>
      {mode === 'existing' ? (
        <form onSubmit={event => { event.preventDefault(); linkExisting(); }}>
          <div className="org-admin-form-group">
            <label className="org-admin-label" htmlFor="select_available_contest">Chọn cuộc thi từ hệ thống:</label>
            <select id="select_available_contest" className="org-admin-input" value="" onChange={event => { if (event.target.value) setKey(event.target.value); }}>
              <option value="">{available.error ? available.error.message : !options ? '-- Đang tải danh sách cuộc thi --'
                : options.length ? '-- Chọn cuộc thi từ hệ thống --' : '-- Không có cuộc thi nào khả dụng (hoặc đã gán hết) --'}</option>
              {options?.map(contest => <option key={contest.key} value={contest.key} translate="no">{`[${contest.key}] ${contest.name} (${(contest.format || 'ICPC').toUpperCase()})`}</option>)}
            </select>
          </div>
          <div className="org-admin-form-group">
            <label className="org-admin-label" htmlFor="link_contest_key">Hoặc nhập trực tiếp Mã / Key cuộc thi:</label>
            <input type="text" id="link_contest_key" className="org-admin-input" placeholder="Ví dụ: HSG_TIN_2026 hoặc cpoj-cup-2026" value={key} onChange={event => setKey(event.target.value)} />
          </div>
          {hint('#c4b5fd', 'color-mix(in srgb, var(--color-accent) 10%, transparent)', 'color-mix(in srgb, var(--color-accent) 25%, transparent)', 'Chế độ Nội bộ Tổ chức:', 'Cuộc thi này sẽ chỉ hiển thị và mở quyền làm bài cho các thành viên chính thức của tổ chức.')}
          <ModalActions onCancel={onClose} busy={busy} label="Gán vào tổ chức" />
        </form>
      ) : (
        <form onSubmit={event => { event.preventDefault(); void send({ contest_name: form.name.trim(), format: form.format, is_rated: form.rated === 'true', description: form.description.trim() }); }}>
          <div className="org-admin-form-group">
            <label className="org-admin-label" htmlFor="new_contest_name">Tên cuộc thi nội bộ *</label>
            <input type="text" id="new_contest_name" required className="org-admin-input" placeholder="Ví dụ: Kỳ Thi Luyện Tập Nội Bộ - Vòng 1" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="org-admin-form-group">
              <label className="org-admin-label" htmlFor="new_contest_format">Thể thức thi</label>
              <select id="new_contest_format" className="org-admin-input" value={form.format} onChange={event => setForm({ ...form, format: event.target.value })}>
                <option value="icpc">ICPC (Xếp hạng phạt thời gian)</option>
                <option value="ioi">IOI (Điểm từng phần)</option>
                <option value="atcoder">AtCoder (Điểm + Phạt)</option>
              </select>
            </div>
            <div className="org-admin-form-group">
              <label className="org-admin-label" htmlFor="new_contest_rated">Tính điểm Rating (Rated)</label>
              <select id="new_contest_rated" className="org-admin-input" value={form.rated} onChange={event => setForm({ ...form, rated: event.target.value })}>
                <option value="false">Không tính Rating (Unrated)</option>
                <option value="true">Có tính Rating nội bộ</option>
              </select>
            </div>
          </div>
          <div className="org-admin-form-group">
            <label className="org-admin-label" htmlFor="new_contest_desc">Mô tả cuộc thi</label>
            <textarea id="new_contest_desc" className="org-admin-input" style={{ height: 70 }} placeholder="Cuộc thi thuật toán dành riêng cho các thành viên tham gia rèn luyện kỹ năng." value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} />
          </div>
          {hint('#6ee7b7', 'rgba(16,185,129,.1)', 'rgba(16,185,129,.25)', 'Quyền truy cập:', 'Cuộc thi tạo mới sẽ tự động khóa và chỉ thành viên tổ chức mới có thể thấy và tham gia.')}
          <ModalActions onCancel={onClose} busy={busy} label="Tạo cuộc thi" submitStyle={{ background: '#10b981' }} />
        </form>
      )}
    </OrgModal>
  );
}

function ContestRow({ slug, contest, onChange }: { slug: string; contest: OrgContest; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const href = `/contests/${encodeURIComponent(contest.key)}`;
  const unlink = async () => {
    if (!confirm(t(`Bạn có chắc chắn muốn gỡ cuộc thi "${contest.name}" (${contest.key}) khỏi tổ chức?`))) return;
    setBusy(true);
    if (await orgWrite(orgApi(slug, 'contests/'), 'DELETE', { contest_key: contest.key })) onChange();
    setBusy(false);
  };
  return (
    <tr>
      <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-primary)' }} translate="no">{contest.key}</td>
      <td><a href={href} style={{ fontWeight: 700, color: 'var(--color-text)', textDecoration: 'none' }} translate="no">{contest.name}</a></td>
      <td style={{ textAlign: 'center' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 9999, background: 'color-mix(in srgb, var(--color-accent) 15%, transparent)', color: 'var(--color-accent)', border: '1px solid color-mix(in srgb, var(--color-accent) 30%, transparent)', fontSize: '.74rem', fontWeight: 700 }}>Chỉ thành viên</span>
      </td>
      <td style={{ textAlign: 'center' }}><span style={{ fontSize: '.76rem', background: 'rgba(255,255,255,.08)', padding: '2px 8px', borderRadius: 4, color: 'var(--color-text-secondary)' }}>{(contest.format || 'ICPC').toUpperCase()}</span></td>
      <td style={{ textAlign: 'center' }}><span style={{ fontSize: '.76rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4, ...STATUS_STYLE[contest.status] }}>{contest.status}</span></td>
      <td style={{ textAlign: 'center', fontWeight: 700 }}>{contest.problems_count}</td>
      <td style={{ textAlign: 'center', fontWeight: 700 }}>{contest.participants_count}</td>
      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
        <a href={href} className="btn-org-outline" style={{ padding: '.28rem .7rem', fontSize: '.78rem', marginRight: 4 }}>Chi tiết</a>
        <button type="button" onClick={() => void unlink()} disabled={busy} className="btn-org-outline" style={{ padding: '.28rem .7rem', fontSize: '.78rem', color: 'var(--color-danger)', borderColor: 'rgba(239,68,68,.3)' }}>Gỡ</button>
      </td>
    </tr>
  );
}

function Contests({ slug }: { slug: string }) {
  const [linking, setLinking] = useState(false);
  const list = useApi<ContestsResponse>(orgApi(slug, 'contests/'));
  const contests = list.data?.data;
  return (
    <>
      <AdminHeader title="Gán & Quản Lý Cuộc Thi Tổ Chức" description="Liên kết các cuộc thi thuật toán từ hệ thống chính vào tổ chức để thành viên tranh tài.">
        <button type="button" onClick={() => setLinking(true)} className="btn-org-cta" style={{ fontSize: '.84rem' }}><Icon name="plus" /> Gán kỳ thi mới</button>
      </AdminHeader>
      <div style={{ overflowX: 'auto' }}>
        <table className="table-custom" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>Mã kỳ thi</th><th>Tên cuộc thi</th><th style={{ textAlign: 'center' }}>Phạm vi</th><th style={{ textAlign: 'center' }}>Thể thức</th>
              <th style={{ textAlign: 'center' }}>Trạng thái</th><th style={{ textAlign: 'center' }}>Số bài</th><th style={{ textAlign: 'center' }}>Thí sinh</th><th style={{ textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {list.error ? <EmptyRow span={8} error>{list.error.message}</EmptyRow>
              : !contests ? <EmptyRow span={8}>Đang tải danh sách cuộc thi...</EmptyRow>
                : !contests.length ? <EmptyRow span={8}>Chưa có cuộc thi nào trong tổ chức. Bấm "Gán kỳ thi mới" để thêm.</EmptyRow>
                  : contests.map(contest => <ContestRow key={contest.key} slug={slug} contest={contest} onChange={() => void list.reload()} />)}
          </tbody>
        </table>
      </div>
      {linking && <LinkContestModal slug={slug} onClose={() => setLinking(false)} onDone={() => void list.reload()} />}
    </>
  );
}

export default function OrganizationAdminContests() {
  return <OrgAdminLayout active="contests">{slug => <Contests slug={slug} />}</OrgAdminLayout>;
}

import { useState, type FormEvent, type ReactNode } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { FORMATS, contestPath, fromLocalInput, toLocalInput } from '@/features/admin-content/model';
import { Scoreboard } from '@/features/admin-content/Scoreboard';
import { api, authHeaders, useApi } from '@/lib/api';
import { formatDate, query } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Quản Lý Kỳ Thi | CodeProOJ Admin',
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/admin/dashboard.css',
    '/frontend/css/pages/admin-content-contest-manage.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

interface Manage {
  key: string; name: string; description: string; format_name: string;
  start_time: string | null; end_time: string | null; time_limit: number | null;
  is_visible: boolean; display_target: string; is_rated: boolean; freeze_time: string | null;
  scoreboard_public: boolean; access_code: string; total_submissions: number;
  problems: { code: string; name: string; points: number; order: number; ac_count: number; total_submissions: number; time_limit: number; memory_limit: number }[];
  participants: { username: string; display_name: string; score: number; cumtime: number; is_disqualified: boolean }[];
  clarifications: { id: number; user: string; problem_code: string; question: string; answer: string; date: string; is_public: boolean }[];
}

type Tab = 'settings' | 'problems' | 'participants' | 'scoreboard' | 'rejudge' | 'clarifications';
const TABS: Tab[] = ['settings', 'problems', 'participants', 'scoreboard', 'rejudge', 'clarifications'];
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function Settings({ data, contest, onSaved }: { data: Manage; contest: string; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: data.name || '', description: data.description || '', format: data.format_name || 'icpc',
    minutes: data.time_limit ? String(Math.round(data.time_limit / 60)) : '',
    start: toLocalInput(data.start_time), end: toLocalInput(data.end_time), freeze: toLocalInput(data.freeze_time),
    access: data.access_code || '', visible: data.is_visible, rated: data.is_rated, publicBoard: data.scoreboard_public, target: data.display_target || 'both',
  });
  const [saving, setSaving] = useState(false);
  const set = (field: keyof typeof form) => (event: { target: { value: string } }) => setForm(previous => ({ ...previous, [field]: event.target.value }));
  const check = (field: 'visible' | 'rated' | 'publicBoard') => (event: { target: { checked: boolean } }) => setForm(previous => ({ ...previous, [field]: event.target.checked }));
  const formats = FORMATS.some(([value]) => value === form.format) ? FORMATS : [...FORMATS, [form.format, form.format] as [string, string]];

  const save = async (event?: FormEvent) => {
    event?.preventDefault();
    setSaving(true);
    try {
      const body = await api(`/api/v2/admin/contest/${contestPath(contest)}/manage`, { method: 'POST', body: {
        action: 'update_settings', name: form.name, description: form.description, format_name: form.format,
        time_limit: form.minutes ? Math.round(Number(form.minutes) * 60) : null,
        start_time: fromLocalInput(form.start), end_time: fromLocalInput(form.end), freeze_time: fromLocalInput(form.freeze),
        access_code: form.access, is_visible: form.visible, display_target: form.target, is_rated: form.rated, scoreboard_public: form.publicBoard,
      } });
      alert(body?.data?.message || t('Đã lưu cài đặt!'));
      onSaved();
    } catch (error) {
      alert(t(`Lỗi khi lưu cài đặt: ${(error as Error).message}`));
    } finally { setSaving(false); }
  };

  return (
    <div className="panel-box">
      <div className="panel-hdr">
        <h3><Icon name="settings" /> Thông tin chung &amp; Luật thi</h3>
        <button type="button" className="btn-act" style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)' }} onClick={() => save()} disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</button>
      </div>
      <div className="panel-bdy">
        <form onSubmit={save}>
          <div className="grid-2">
            <div className="form-group"><label className="form-label" htmlFor="cfgName">Tên kỳ thi</label><input id="cfgName" type="text" className="form-input" value={form.name} onChange={set('name')} required /></div>
            <div className="form-group"><label className="form-label" htmlFor="cfgKey">Mã định danh (Key)</label><input id="cfgKey" type="text" className="form-input" value={data.key} readOnly translate="no" style={{ opacity: 0.7, cursor: 'not-allowed' }} /></div>
          </div>
          <div className="form-group"><label className="form-label" htmlFor="cfgDescription">Mô tả kỳ thi</label><textarea id="cfgDescription" className="form-textarea" rows={3} value={form.description} onChange={set('description')} /></div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="cfgFormat">Thể thức chấm điểm (Format)</label>
              <select id="cfgFormat" className="form-select" value={form.format} onChange={set('format')}>
                {formats.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label" htmlFor="cfgTimeLimit">Thời lượng thi (phút, để trống nếu cố định thời gian)</label><input id="cfgTimeLimit" type="number" className="form-input" value={form.minutes} onChange={set('minutes')} placeholder="Ví dụ: 180" /></div>
          </div>
          <div className="grid-2">
            <div className="form-group"><label className="form-label" htmlFor="cfgStartTime">Thời gian bắt đầu</label><input id="cfgStartTime" type="datetime-local" className="form-input" value={form.start} onChange={set('start')} /></div>
            <div className="form-group"><label className="form-label" htmlFor="cfgEndTime">Thời gian kết thúc</label><input id="cfgEndTime" type="datetime-local" className="form-input" value={form.end} onChange={set('end')} /></div>
          </div>
          <div className="grid-2">
            <div className="form-group"><label className="form-label" htmlFor="cfgFreezeTime">Thời điểm đóng băng bảng điểm (Freeze)</label><input id="cfgFreezeTime" type="datetime-local" className="form-input" value={form.freeze} onChange={set('freeze')} /></div>
            <div className="form-group"><label className="form-label" htmlFor="cfgAccessCode">Mã truy cập / Mật khẩu (Access Code)</label><input id="cfgAccessCode" type="text" className="form-input" value={form.access} onChange={set('access')} placeholder="Để trống nếu công khai" translate="no" /></div>
          </div>
          <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', cursor: 'pointer' }}><input type="checkbox" checked={form.visible} onChange={check('visible')} style={{ width: 18, height: 18 }} /> Hiển thị công khai (Is Visible)</label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', cursor: 'pointer' }}><input type="checkbox" checked={form.rated} onChange={check('rated')} style={{ width: 18, height: 18 }} /> Tính điểm xếp hạng (Is Rated)</label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', cursor: 'pointer' }}><input type="checkbox" checked={form.publicBoard} onChange={check('publicBoard')} style={{ width: 18, height: 18 }} /> Bảng điểm công khai (Public Scoreboard)</label>
          </div>
          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label className="form-label" htmlFor="cfgDisplayTarget">Nơi hiển thị cuộc thi</label>
            <select id="cfgDisplayTarget" className="form-input" value={form.target} onChange={set('target')}>
              <option value="both">Trên web và client</option><option value="web">Chỉ trên web</option><option value="client">Chỉ trên client</option>
            </select>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddModal({ kind, count, onClose, onSubmit }: { kind: 'problem' | 'participant'; count: number; onClose: () => void; onSubmit: (body: Record<string, unknown>) => Promise<boolean> }) {
  const [value, setValue] = useState('');
  const [points, setPoints] = useState('100');
  const [order, setOrder] = useState(String(count + 1));
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!value.trim()) return alert(t(kind === 'problem' ? 'Vui lòng nhập mã bài tập' : 'Vui lòng nhập tên tài khoản'));
    setBusy(true);
    const ok = await onSubmit(kind === 'problem'
      ? { action: 'add_problem', problem_code: value.trim(), points: Number(points), order: Number(order) }
      : { action: 'add_participant', username: value.trim() });
    if (ok) onClose(); else setBusy(false);
  };
  const title = kind === 'problem' ? 'Thêm bài tập vào kỳ thi' : 'Thêm thí sinh vào kỳ thi';
  return (
    <Modal label={title} onClose={onClose} className="modal-box">
      <form onSubmit={submit}>
        <h3 style={{ marginTop: 0, color: 'var(--color-text)' }}><Icon name="plus" /> {title}</h3>
        {kind === 'problem' ? (
          <>
            <div className="form-group"><label className="form-label" htmlFor="addProbCode">Mã bài tập (Code)</label><input id="addProbCode" type="text" className="form-input" value={value} onChange={event => setValue(event.target.value)} placeholder="Ví dụ: SUMA, KNAPSACK" translate="no" autoFocus /></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label" htmlFor="addProbPoints">Điểm số</label><input id="addProbPoints" type="number" className="form-input" value={points} onChange={event => setPoints(event.target.value)} /></div>
              <div className="form-group"><label className="form-label" htmlFor="addProbOrder">Thứ tự hiển thị (Order)</label><input id="addProbOrder" type="number" className="form-input" value={order} onChange={event => setOrder(event.target.value)} /></div>
            </div>
          </>
        ) : (
          <div className="form-group"><label className="form-label" htmlFor="addPartUsername">Tên tài khoản (Username)</label><input id="addPartUsername" type="text" className="form-input" value={value} onChange={event => setValue(event.target.value)} placeholder="Nhập username thí sinh" translate="no" autoFocus /></div>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button type="button" className="btn-top btn-top-secondary" onClick={onClose}>Hủy</button>
          <button type="submit" className="btn-top btn-top-primary" disabled={busy}>{kind === 'problem' ? 'Thêm bài' : 'Thêm thí sinh'}</button>
        </div>
      </form>
    </Modal>
  );
}

function ManageContest({ contest }: { contest: string }) {
  const [tab, setTab] = useState<Tab>(() => {
    const wanted = query('tab').replace(/^tab/i, '').toLowerCase();
    return (TABS as string[]).includes(wanted) ? wanted as Tab : 'settings';
  });
  const [modal, setModal] = useState<'problem' | 'participant' | null>(null);
  const [busy, setBusy] = useState(false);
  const [archive, setArchive] = useState('');
  const [rejudge, setRejudge] = useState<{ color: string; text: string } | null>(null);
  const manage = useApi<{ data: Manage }>(`/api/v2/admin/contest/${contestPath(contest)}/manage`);
  const data = manage.data?.data;
  const managePath = `/api/v2/admin/contest/${contestPath(contest)}/manage`;

  const post = async (body: Record<string, unknown>, question?: string) => {
    if (question && !confirm(t(question))) return false;
    setBusy(true);
    try {
      const result = await api(managePath, { method: 'POST', body });
      if (body.action !== 'add_problem' && body.action !== 'add_participant') alert(result?.data?.message || t('Đã cập nhật'));
      await manage.reload();
      return true;
    } catch (error) {
      alert(t(`Lỗi: ${(error as Error).message}`));
      return false;
    } finally { setBusy(false); }
  };

  const download = async () => {
    setBusy(true);
    setArchive('Đang đóng gói dữ liệu cuộc thi…');
    try {
      const response = await fetch(`/api/v2/admin/contest/${contestPath(contest)}/archive`, { method: 'POST', credentials: 'same-origin', headers: authHeaders() });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        const missing = Array.isArray(body.missing_packages) && body.missing_packages.length ? ` (${body.missing_packages.join(', ')})` : '';
        throw new Error((body.error || body.detail || 'Không thể tải bản lưu. Kiểm tra quyền quản trị và thử lại.') + missing);
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(await response.blob());
      link.download = `contest-${contest.replace(/[^a-zA-Z0-9_-]/g, '_')}.zip`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      setArchive('Đã tạo bản lưu. Tệp chứa mã nguồn và bộ test riêng tư; hãy lưu ở nơi chỉ người có quyền truy cập được.');
    } catch (error) {
      setArchive((error as Error).message);
    } finally { setBusy(false); }
  };

  const runRejudge = async () => {
    if (!confirm(t(`Xác nhận rejudge toàn bộ bài nộp của kỳ thi ${contest}? Quá trình này sẽ chấm lại và cập nhật bảng điểm!`))) return;
    setBusy(true);
    setRejudge({ color: 'var(--color-warning)', text: '⏳ Đang gửi lệnh rejudge...' });
    try {
      const body = await api(`/api/v2/rejudge/contest/${contestPath(contest)}`, { method: 'POST' });
      setRejudge({ color: 'var(--color-success)', text: `${body?.data?.message || 'Đã kích hoạt rejudge thành công!'}` });
      void manage.reload();
    } catch (error) {
      setRejudge({ color: 'var(--color-danger)', text: `Lỗi: ${(error as Error).message}` });
    } finally { setBusy(false); }
  };

  const tabButton = (id: Tab, label: ReactNode) => (
    <button key={id} type="button" role="tab" aria-selected={tab === id} className={`tab-btn${tab === id ? ' active' : ''}`} onClick={() => setTab(id)}>{label}</button>
  );
  const empty = (columns: number, text: string, color = 'var(--color-text-muted)') => <tr><td colSpan={columns} style={{ textAlign: 'center', color, padding: '2rem' }}>{text}</td></tr>;
  const loadingRow = (columns: number) => manage.error ? empty(columns, `Không thể tải thông tin kỳ thi: ${manage.error.message}`, 'var(--color-danger)') : empty(columns, 'Đang tải...');

  return (
    <>
      <div className="admin-topbar">
        <div className="topbar-title">
          <h1>Quản Lý Kỳ Thi: <span style={{ color: 'var(--color-primary)' }} translate="no">{data?.name || contest}</span></h1>
          <p>Cấu hình thời gian, đề bài, thí sinh, đóng băng bảng điểm và rejudge kỳ thi.</p>
        </div>
        <div className="topbar-actions">
          <button type="button" className="btn-top btn-top-secondary" onClick={download} disabled={busy} aria-busy={archive === 'Đang đóng gói dữ liệu cuộc thi…'}>Tải bản lưu ZIP</button>
          <button type="button" className={data?.freeze_time ? 'btn-top btn-freeze' : 'btn-top btn-top-secondary'} disabled={busy || !data} onClick={() => post({ action: 'toggle_freeze' })}>
            {data?.freeze_time ? 'Mở bảng điểm (Unfreeze)' : 'Đóng băng bảng điểm'}
          </button>
          <a href={`/contest/${contestPath(contest)}`} target="_blank" rel="noopener" className="btn-top btn-top-primary">Xem trang thi</a>
        </div>
      </div>
      {archive && <p role="status" aria-live="polite">{archive}</p>}
      {manage.error && <p role="alert" style={{ color: 'var(--color-danger)', marginBottom: '1rem' }}>{`Không thể tải thông tin kỳ thi: ${manage.error.message}`}</p>}

      <div className="tab-nav" role="tablist">
        {tabButton('settings', <><Icon name="settings" /> Cài đặt &amp; Thời gian</>)}
        {tabButton('problems', `Đề bài thi (${data?.problems.length ?? 0})`)}
        {tabButton('participants', <><Icon name="users" /> {`Thí sinh (${data?.participants.length ?? 0})`}</>)}
        {tabButton('scoreboard', <><Icon name="trophy" /> Bảng điểm trực tiếp</>)}
        {tabButton('rejudge', 'Chấm lại (Rejudge)')}
        {tabButton('clarifications', <><Icon name="bell" /> Hỏi đáp &amp; Thông báo</>)}
      </div>

      <div className={`tab-pane${tab === 'settings' ? ' active' : ''}`} role="tabpanel">
        {data ? <Settings key={JSON.stringify([data.name, data.start_time, data.end_time, data.freeze_time, data.time_limit])} data={data} contest={contest} onSaved={manage.reload} />
          : <div className="panel-box"><div className="panel-bdy" role="status">{manage.error ? manage.error.message : 'Đang tải...'}</div></div>}
      </div>

      <div className={`tab-pane${tab === 'problems' ? ' active' : ''}`} role="tabpanel">
        <div className="panel-box">
          <div className="panel-hdr">
            <h3>Danh sách Bài thi trong Contest</h3>
            <button type="button" className="btn-act" style={{ background: '#10b981', color: '#fff' }} onClick={() => setModal('problem')}><Icon name="plus" /> Thêm bài tập vào kỳ thi</button>
          </div>
          <div className="panel-bdy" style={{ padding: 0, overflowX: 'auto' }}>
            <table className="admin-tbl">
              <thead><tr><th style={{ width: 70 }}>Thứ tự</th><th>Mã bài</th><th>Tên bài tập</th><th>Điểm</th><th>Giới hạn</th><th>Số thí sinh AC</th><th>Tổng nộp</th><th>Thao tác</th></tr></thead>
              <tbody>
                {!data ? loadingRow(8) : !data.problems.length ? empty(8, 'Chưa có bài thi nào trong kỳ thi. Nhấn "Thêm bài tập" để gán bài.')
                  : data.problems.map((problem, index) => (
                    <tr key={problem.code}>
                      <td style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{LETTERS[index] || index + 1}</td>
                      <td><code translate="no">{problem.code}</code></td>
                      <td><strong translate="no">{problem.name}</strong></td>
                      <td><span className="badge-v bv-other">{`${problem.points} đ`}</span></td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{`${problem.time_limit}s / ${Math.round(problem.memory_limit / 1024)}MB`}</td>
                      <td><span className="badge-v bv-AC">{`${problem.ac_count} AC`}</span></td>
                      <td>{`${problem.total_submissions} bài`}</td>
                      <td><button type="button" className="btn-act" style={{ color: 'var(--color-danger)' }} disabled={busy} onClick={() => post({ action: 'remove_problem', problem_code: problem.code }, `Bạn có chắc muốn gỡ bài tập ${problem.code} khỏi kỳ thi?`)}>Gỡ</button></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className={`tab-pane${tab === 'participants' ? ' active' : ''}`} role="tabpanel">
        <div className="panel-box">
          <div className="panel-hdr">
            <h3><Icon name="users" /> Danh sách Thí sinh Tham Gia</h3>
            <button type="button" className="btn-act" style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)' }} onClick={() => setModal('participant')}><Icon name="plus" /> Thêm thí sinh</button>
          </div>
          <div className="panel-bdy" style={{ padding: 0, overflowX: 'auto' }}>
            <table className="admin-tbl">
              <thead><tr><th>#</th><th>Tên tài khoản</th><th>Tên hiển thị</th><th>Điểm hiện tại</th><th>Tổng thời gian</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
              <tbody>
                {!data ? loadingRow(7) : !data.participants.length ? empty(7, 'Chưa có thí sinh tham gia.')
                  : data.participants.map((user, index) => (
                    <tr key={user.username}>
                      <td>{index + 1}</td>
                      <td><strong translate="no">{user.username}</strong></td>
                      <td translate="no">{user.display_name}</td>
                      <td><span style={{ fontWeight: 700, color: 'var(--color-success)' }}>{user.score || 0}</span></td>
                      <td>{`${user.cumtime || 0} phút`}</td>
                      <td>{user.is_disqualified ? <span className="badge-v bv-WA">Bị loại</span> : <span className="badge-v bv-AC">Hợp lệ</span>}</td>
                      <td><button type="button" className="btn-act" style={{ color: 'var(--color-danger)' }} disabled={busy} onClick={() => post({ action: 'remove_participant', username: user.username }, `Bạn có chắc muốn xóa thí sinh ${user.username}?`)}>Xóa</button></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className={`tab-pane${tab === 'scoreboard' ? ' active' : ''}`} role="tabpanel">
        <Scoreboard contest={contest} active={tab === 'scoreboard'} />
      </div>

      <div className={`tab-pane${tab === 'rejudge' ? ' active' : ''}`} role="tabpanel">
        <div className="panel-box">
          <div className="panel-hdr"><h3>Chấm Lại Toàn Bộ Kỳ Thi (Rejudge Contest)</h3></div>
          <div className="panel-bdy">
            <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', padding: '1.25rem', borderRadius: 10, marginBottom: '1.5rem' }}>
              <h4 style={{ color: 'var(--color-danger)', margin: '0 0 0.5rem 0' }}>⚠️ Lưu ý quan trọng</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', margin: 0 }}>Tính năng này sẽ đặt lại kết quả và gửi toàn bộ các bài nộp của kỳ thi vào cụm máy chấm. Thao tác này phù hợp khi bạn vừa cập nhật lại bộ test case hoặc điểm số của các bài tập.</p>
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text)' }}>Tổng số bài nộp trong kỳ thi: <span style={{ color: 'var(--color-primary)' }}>{data?.total_submissions ?? '—'}</span></div>
            </div>
            <button type="button" className="btn-top btn-danger" style={{ padding: '0.75rem 1.5rem', fontSize: '0.95rem' }} disabled={busy} onClick={runRejudge}>Bắt đầu Chấm Lại Toàn Bộ Bài Nộp</button>
            {rejudge && <div role="status" style={{ marginTop: '1rem', fontWeight: 600, color: rejudge.color }}>{rejudge.text}</div>}
          </div>
        </div>
      </div>

      <div className={`tab-pane${tab === 'clarifications' ? ' active' : ''}`} role="tabpanel">
        <div className="panel-box">
          <div className="panel-hdr"><h3><Icon name="bell" /> Hỏi Đáp &amp; Đính Chính Đề Bài</h3></div>
          <div className="panel-bdy" style={{ padding: 0, overflowX: 'auto' }}>
            <table className="admin-tbl">
              <thead><tr><th>ID</th><th>Thí sinh</th><th>Bài tập</th><th>Câu hỏi</th><th>Trả lời</th><th>Công khai</th><th>Thời gian</th></tr></thead>
              <tbody>
                {!data ? loadingRow(7) : !data.clarifications.length ? empty(7, 'Chưa có câu hỏi làm rõ đề bài nào.')
                  : data.clarifications.map(item => (
                    <tr key={item.id}>
                      <td>{`#${item.id}`}</td>
                      <td translate="no">{item.user}</td>
                      <td>{item.problem_code ? <code translate="no">{item.problem_code}</code> : <code>Toàn kỳ thi</code>}</td>
                      <td translate="no">{item.question}</td>
                      <td style={{ color: item.answer ? 'var(--color-success)' : 'var(--color-warning)' }}>{item.answer ? <span translate="no">{item.answer}</span> : <em>Chưa trả lời</em>}</td>
                      <td>{item.is_public ? 'Công khai' : 'Riêng tư'}</td>
                      <td style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{formatDate(item.date)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modal && <AddModal kind={modal} count={data?.problems.length ?? 0} onClose={() => setModal(null)} onSubmit={body => post(body)} />}
    </>
  );
}

export default function ManagePage() {
  const [contest] = useState(() => query('contest') || query('key'));
  return (
    <AdminLayout active="/admin/contests">
      {contest ? <ManageContest contest={contest} /> : (
        <div className="panel-box"><div className="panel-bdy" role="alert">
          <p style={{ marginBottom: '1rem' }}>Chưa chọn kỳ thi để quản lý.</p>
          <a href="/admin/contests" className="btn-top btn-top-primary">&larr; Danh sách kỳ thi</a>
        </div></div>
      )}
    </AdminLayout>
  );
}

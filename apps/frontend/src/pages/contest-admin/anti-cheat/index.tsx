import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AppealDialog, EvidenceDialog, type AcAppeal, type AcCase } from '@/features/contest-admin/AntiCheatDialogs';
import { ContestAdminLayout } from '@/features/contest-admin/ContestAdminLayout';
import { acApi, errorText } from '@/features/contest-admin/model';
import { ErrorText } from '@/features/contest-admin/ui';
import { api, useApi, type ApiError } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Chống gian lận | Contest Admin',
  css: [
    '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
    '/frontend/css/global/common.css', '/frontend/css/global/icons.css', '/frontend/css/components/navbar.css',
    '/frontend/css/contest-admin/contest-admin.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
    '/frontend/css/contest-admin/anti-cheat.css',
  ],
};

const VIEWS = [
  ['dashboard', 'Tổng quan'], ['scans', 'Lượt quét'], ['similarity', 'Tương đồng'], ['groups', 'Nhóm nghi vấn'],
  ['cases', 'Hồ sơ & bằng chứng'], ['ai-risk', 'AI Risk'], ['penalties', 'Xử lý'], ['appeals', 'Kháng nghị'],
  ['settings', 'Cấu hình'], ['audit', 'Nhật ký'],
] as const;
type View = typeof VIEWS[number][0];
const isView = (name: string): name is View => VIEWS.some(([id]) => id === name);

interface Dashboard {
  enabled: boolean; scanned_submissions: number; flagged_submissions: number; high_risk_cases: number;
  scans: number; pending_scans: number; open_cases: number; confirmed_cases: number;
  latest_scan: { id: number; status: string; processed: number; total: number; matches: number } | null;
}
interface Scan { id: number; status: string; processed: number; total: number; matches: number; error: string; target_submission: number | null; created_at: string }
interface Similarity { id: number; case_id: number | null; problem: string; score: number; submission_a: number; submission_b: number; user_a: string; user_b: string; algorithm_version: string }
interface Penalty { id: number; case_id: number; user: string; kind: string; issued_by: string; created_at: string; revoked: boolean }
interface AuditItem { id: number; action: string; actor: string; target_type: string; target_id: string; details: string; created_at: string }
interface Policy { enabled: boolean; similarity_threshold: number; min_tokens: number; scan_mode: string }

type Notice = { text: string; kind: '' | 'error' | 'success' };
const when = (iso: string) => new Date(iso).toLocaleString('vi-VN');
const Badge = ({ status }: { status: string }) => <span className="ac-badge" data-status={status}>{status}</span>;
const Score = ({ value }: { value: number }) => <span className="ac-score" data-high={String(value >= 95)}>{`${value.toFixed(2)}%`}</span>;

/** tbody contents for loading, error and empty states. */
function Rows<T>({ cols, data, error, empty, children }: { cols: number; data: T[] | undefined; error: ApiError | null; empty: string; children: (items: T[]) => ReactNode }) {
  if (data?.length) return <>{children(data)}</>;
  const text = error ? <ErrorText error={error} /> : data ? empty : 'Đang tải...';
  return <tr><td colSpan={cols} role={error ? 'alert' : undefined}>{text}</td></tr>;
}

function Panel({ title, note, aside, children }: { title: string; note: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="ac-panel">
      <div className="ac-panel-head"><div><h2>{title}</h2><p>{note}</p></div>{aside}</div>
      {children}
    </div>
  );
}

function SettingsView({ contestKey, notify, refresh }: { contestKey: string; notify: (text: string, kind: Notice['kind']) => void; refresh: () => void }) {
  const policy = useApi<Policy>(acApi(contestKey, '/settings'));
  const [form, setForm] = useState<Policy | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (policy.data) setForm(policy.data); }, [policy.data]);

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await api(acApi(contestKey, '/settings'), { method: 'PATCH', body: { ...form!, similarity_threshold: Number(form!.similarity_threshold), min_tokens: Number(form!.min_tokens) } });
      notify('Đã lưu chính sách quét.', 'success');
      refresh();
    } catch (error) { notify(errorText(error), 'error'); } finally { setSaving(false); }
  }

  return (
    <Panel title="Chính sách quét" note="Ngưỡng mặc định là 89%; mã ngắn và lời giải khuôn mẫu dễ trùng khớp giả.">
      {!form ? <p className="ac-form" role={policy.error ? 'alert' : 'status'}>{policy.error ? <ErrorText error={policy.error} /> : 'Đang tải...'}</p> : (
        <form className="ac-form" onSubmit={save}>
          <label className="ac-toggle"><span>Bật quét tự động</span><input type="checkbox" checked={form.enabled} onChange={e => setForm({ ...form, enabled: e.target.checked })} /></label>
          <label><span>Ngưỡng tạo hồ sơ (%)</span><input type="number" min={50} max={100} required value={form.similarity_threshold} onChange={e => setForm({ ...form, similarity_threshold: e.target.value as unknown as number })} /></label>
          <label><span>Số token tối thiểu</span><input type="number" min={20} max={500} required value={form.min_tokens} onChange={e => setForm({ ...form, min_tokens: e.target.value as unknown as number })} /></label>
          <label><span>Chế độ quét</span>
            <select value={form.scan_mode} onChange={e => setForm({ ...form, scan_mode: e.target.value })}>
              <option value="realtime">Sau khi nộp bài</option><option value="scheduled">Theo lịch mỗi giờ</option><option value="manual">Thủ công</option>
            </select>
          </label>
          <div className="ac-form-footer"><p>Vượt ngưỡng sẽ tạo hồ sơ chờ duyệt, không tự động ban.</p><button className="ca-btn ca-btn-primary" type="submit" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu chính sách'}</button></div>
        </form>
      )}
    </Panel>
  );
}

function AntiCheat({ contestKey }: { contestKey: string }) {
  const [view, setView] = useState<View>(() => { const hash = location.hash.slice(1); return isView(hash) ? hash : 'dashboard'; });
  const [notice, setNotice] = useState<Notice>({ text: '', kind: '' });
  const [caseFilter, setCaseFilter] = useState('');
  const [openCase, setOpenCase] = useState<number | null>(null);
  const [openAppeal, setOpenAppeal] = useState<AcAppeal | null>(null);
  const [scanning, setScanning] = useState(false);
  const notify = useCallback((text: string, kind: Notice['kind'] = '') => setNotice({ text, kind }), []);
  const path = (name: View, tail: string) => (view === name ? acApi(contestKey, tail) : null);

  const dashboard = useApi<Dashboard>(acApi(contestKey, '/dashboard'));
  const similarities = useApi<{ similarities: Similarity[] }>(view === 'dashboard' || view === 'similarity' ? acApi(contestKey, '/similarities') : null);
  const scans = useApi<{ scans: Scan[] }>(path('scans', '/scans'));
  const groups = useApi<{ groups: string[][] }>(path('groups', '/groups'));
  const cases = useApi<{ cases: AcCase[] }>(path('cases', `/cases${caseFilter ? `?status=${encodeURIComponent(caseFilter)}` : ''}`));
  const penalties = useApi<{ penalties: Penalty[] }>(path('penalties', '/penalties'));
  const appeals = useApi<{ appeals: AcAppeal[] }>(path('appeals', '/appeals'));
  const audit = useApi<{ audit: AuditItem[] }>(path('audit', '/audit'));

  const refreshRef = useRef(() => {});
  // Settings are not reloaded here, so a poll never overwrites unsaved policy edits.
  refreshRef.current = () => {
    void dashboard.reload();
    const section = { dashboard: similarities, similarity: similarities, scans, groups, cases, penalties, appeals, audit }[view as string];
    if (section) void section.reload();
  };
  const refresh = useCallback(() => refreshRef.current(), []);

  function show(next: string) {
    const target = isView(next) ? next : 'dashboard';
    setView(target);
    if (location.hash.slice(1) !== target) history.replaceState(null, '', `#${target}`);
  }

  useEffect(() => {
    const onHash = () => show(location.hash.slice(1));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const dialogOpen = openCase !== null || openAppeal !== null;
  useEffect(() => {
    if (dialogOpen) return undefined;
    const timer = setInterval(() => { if (!document.hidden) refresh(); }, 30000);
    return () => clearInterval(timer);
  }, [dialogOpen, refresh]);

  async function post(tail: string, success: string) {
    try {
      await api(acApi(contestKey, tail), { method: 'POST', body: {} });
      notify(success, 'success');
      refresh();
    } catch (error) { notify(errorText(error), 'error'); }
  }

  async function startScan() {
    setScanning(true);
    await post('/scans', 'Đã xếp lượt quét toàn bộ kỳ thi.');
    setScanning(false);
  }

  const d = dashboard.data;
  const dashError = dashboard.error ? `Một số dữ liệu chưa tải được: ${dashboard.error.message}` : '';
  const shown = notice.text || dashError;
  const sims = similarities.data?.similarities;

  return (
    <>
      <div className="ac-hero">
        <div>
          <span className="ac-eyebrow">OJ Anti-Cheat engine</span>
          <h2>Trung tâm kiểm tra gian lận</h2>
          <p>Bot tìm tín hiệu tương đồng, lưu bằng chứng và chuyển hồ sơ cho người quản trị. Không có quyết định kỷ luật tự động.</p>
        </div>
        <div className="ac-hero-actions">
          <span className="ac-state" data-active={d ? String(d.enabled) : undefined}>{d ? (d.enabled ? 'Bot đang bật' : 'Bot đang tắt') : 'Đang tải...'}</span>
          <button className="ca-btn ca-btn-secondary" type="button" onClick={refresh}>Làm mới</button>
          <button className="ca-btn ca-btn-primary" type="button" onClick={startScan} disabled={scanning}>{scanning ? 'Đang xếp lượt...' : 'Quét kỳ thi'}</button>
        </div>
      </div>
      <div className="ac-notice" role="status" aria-live="polite" data-kind={notice.text ? notice.kind : dashError ? 'error' : ''}>{shown}</div>
      <nav className="ac-nav" aria-label="Các mục chống gian lận">
        {VIEWS.map(([id, label]) => (
          <button key={id} type="button" className={`ac-nav-item${view === id ? ' active' : ''}`} aria-current={view === id ? 'page' : undefined} onClick={() => show(id)}>{label}</button>
        ))}
      </nav>

      {view === 'dashboard' && (
        <section className="ac-view">
          <div className="ac-stats" aria-label="Tổng quan chống gian lận">
            <div className="ac-card"><span>Bài đã quét</span><strong>{d?.scanned_submissions ?? '—'}</strong><small>Ước tính từ lượt quét hoàn tất</small></div>
            <div className="ac-card"><span>Bài bị đánh dấu</span><strong>{d?.flagged_submissions ?? '—'}</strong><small>Chưa đồng nghĩa với vi phạm</small></div>
            <div className="ac-card"><span>Hồ sơ cần duyệt</span><strong>{d?.open_cases ?? '—'}</strong><small>{d ? `${d.high_risk_cases} hồ sơ ưu tiên cao (≥95%)` : '— hồ sơ ưu tiên cao'}</small></div>
            <div className="ac-card"><span>Đã xác nhận</span><strong>{d?.confirmed_cases ?? '—'}</strong><small>Sau khi người có quyền xem xét</small></div>
          </div>
          <div className="ac-overview-grid">
            <div className="ac-panel">
              <div className="ac-panel-head"><div><h2>Hoạt động bot</h2><p>{!d ? 'Đang tải trạng thái...' : d.latest_scan
                ? `Lượt mới nhất #${d.latest_scan.id}: ${d.latest_scan.status} · ${d.latest_scan.processed}/${d.latest_scan.total} bài · ${d.latest_scan.matches} cặp nghi vấn`
                : 'Chưa có lượt quét nào.'}</p></div></div>
              <div className="ac-overview-body">
                <div><span>Lượt quét</span><strong>{d?.scans ?? '—'}</strong></div>
                <div><span>Đang chờ / đang chạy</span><strong>{d?.pending_scans ?? '—'}</strong></div>
                <p>Bot phân tích bản nộp sau khi máy chấm nhận bài. Việc chấm điểm hoạt động độc lập.</p>
              </div>
            </div>
            <div className="ac-panel">
              <div className="ac-panel-head"><div><h2>Cặp cần xem trước</h2><p>Ưu tiên theo điểm tương đồng hiện có.</p></div><button type="button" className="ac-text-button" onClick={() => show('similarity')}>Xem tất cả →</button></div>
              <div className="ac-top-matches">
                {similarities.error ? <ErrorText error={similarities.error} /> : !sims ? 'Đang tải...' : !sims.length ? 'Chưa có cặp nghi vấn.'
                  : sims.slice(0, 3).map(item => (
                    <div key={item.id} className="ac-top-match">
                      <div><strong translate="no">{`${item.user_a} ↔ ${item.user_b}`}</strong><small>{`Bài ${item.problem}`}</small></div>
                      <Score value={item.score} />
                      <button type="button" className="ac-text-button" onClick={() => (item.case_id ? setOpenCase(item.case_id) : show('similarity'))}>Xem →</button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
          <div className="ac-principle"><strong>Quy tắc xử lý</strong><span>Điểm từ ngưỡng cấu hình chỉ tạo hồ sơ. Người có quyền phải kiểm tra mã nguồn, bối cảnh bài toán và quy chế cuộc thi trước khi cảnh cáo hoặc loại thí sinh.</span></div>
        </section>
      )}

      {view === 'scans' && (
        <section className="ac-view"><Panel title="Lượt quét" note="Tiến độ quét mã nguồn và lỗi cần thử lại.">
          <div className="ac-scroll"><table className="ac-table">
            <thead><tr><th>Mã quét</th><th>Phạm vi</th><th>Trạng thái</th><th>Tiến độ</th><th>Cặp nghi vấn</th><th>Thời điểm</th><th></th></tr></thead>
            <tbody><Rows cols={7} data={scans.data?.scans} error={scans.error} empty="Chưa có lượt quét.">{items => items.map(scan => (
              <tr key={scan.id}>
                <td>#{scan.id}</td>
                <td>{scan.target_submission ? `Bài nộp #${scan.target_submission}` : 'Toàn bộ kỳ thi'}</td>
                <td><Badge status={scan.status} /></td>
                <td>{`${scan.processed}/${scan.total}`}</td>
                <td>{scan.matches}</td>
                <td>{when(scan.created_at)}</td>
                <td>{scan.status === 'FAILED' ? <button type="button" onClick={() => post(`/scans/${scan.id}/retry`, 'Đã xếp lại lượt quét.')}>Thử lại</button> : scan.error}</td>
              </tr>
            ))}</Rows></tbody>
          </table></div>
        </Panel></section>
      )}

      {view === 'similarity' && (
        <section className="ac-view"><Panel title="Cặp mã nguồn tương đồng" note="Điểm là Jaccard trên dấu vân tay token đã chuẩn hóa, không phải xác suất gian lận.">
          <div className="ac-scroll"><table className="ac-table">
            <thead><tr><th>Thí sinh</th><th>Bài</th><th>Bài nộp</th><th>Tương đồng</th><th>Thuật toán</th><th></th></tr></thead>
            <tbody><Rows cols={6} data={sims} error={similarities.error} empty="Chưa có cặp mã nguồn vượt ngưỡng trong kỳ thi này.">{items => items.map(item => (
              <tr key={item.id}>
                <td translate="no">{`${item.user_a} ↔ ${item.user_b}`}</td>
                <td translate="no">{item.problem}</td>
                <td>{`#${item.submission_a} · #${item.submission_b}`}</td>
                <td><Score value={item.score} /></td>
                <td>{item.algorithm_version}</td>
                <td>{item.case_id ? <button type="button" onClick={() => setOpenCase(item.case_id)}>Xem hồ sơ</button> : '—'}</td>
              </tr>
            ))}</Rows></tbody>
          </table></div>
        </Panel></section>
      )}

      {view === 'groups' && (
        <section className="ac-view"><Panel title="Nhóm nghi vấn" note="Nhóm từ ba thí sinh trở lên được nối bởi các cặp vượt ngưỡng. Đây là gợi ý điều tra.">
          <div className="ac-group-list">
            {groups.error ? <ErrorText error={groups.error} /> : !groups.data ? 'Đang tải...' : !groups.data.groups.length ? 'Chưa có nhóm từ ba thí sinh trở lên.'
              : groups.data.groups.map((users, index) => (
                <div key={users.join()} className="ac-group"><strong>{`Nhóm ${index + 1} · ${users.length} thí sinh`}</strong><p translate="no">{users.join(' · ')}</p></div>
              ))}
          </div>
        </Panel></section>
      )}

      {view === 'cases' && (
        <section className="ac-view"><Panel title="Hồ sơ & bằng chứng" note="Xem mã nguồn đối chiếu, ghi lý do rồi quyết định xử lý." aside={(
          <label className="ac-filter">Trạng thái <select value={caseFilter} onChange={e => setCaseFilter(e.target.value)}>
            <option value="">Tất cả</option><option value="OPEN">Mới</option><option value="UNDER_REVIEW">Đang duyệt</option><option value="CONFIRMED">Đã xác nhận</option>
            <option value="DISMISSED">Bác bỏ</option><option value="APPEALED">Kháng nghị</option><option value="CLOSED">Đã đóng</option>
          </select></label>
        )}>
          <div className="ac-scroll"><table className="ac-table">
            <thead><tr><th>Hồ sơ</th><th>Bài</th><th>Thí sinh</th><th>Tương đồng</th><th>Trạng thái</th><th>Ngày tạo</th><th></th></tr></thead>
            <tbody><Rows cols={7} data={cases.data?.cases} error={cases.error} empty="Chưa có hồ sơ nghi vấn.">{items => items.map(item => (
              <tr key={item.id}>
                <td>#{item.id}</td>
                <td translate="no">{item.problem}</td>
                <td translate="no">{`${item.user_a} · ${item.user_b}`}</td>
                <td>{`${item.score.toFixed(2)}%`}</td>
                <td><Badge status={item.status} /></td>
                <td>{when(item.created_at)}</td>
                <td><button type="button" onClick={() => setOpenCase(item.id)}>Xem bằng chứng</button></td>
              </tr>
            ))}</Rows></tbody>
          </table></div>
        </Panel></section>
      )}

      {view === 'ai-risk' && (
        <section className="ac-view">
          <div className="ac-panel ac-explainer">
            <span className="ac-eyebrow">Advanced detection</span>
            <h2>AI Risk chưa được kích hoạt</h2>
            <p>Hiện chưa có mô hình được hiệu chỉnh và kiểm định trên dữ liệu của CodeProOJ. Hệ thống không gán điểm AI hoặc tự động kết luận thí sinh dùng AI chỉ từ mã nguồn.</p>
            <div className="ac-principle"><strong>Khi cần xác minh</strong><span>Ban tổ chức có thể yêu cầu thí sinh giải thích thuật toán, lịch sử làm bài và đối chiếu với quy chế đã công bố trước kỳ thi.</span></div>
          </div>
        </section>
      )}

      {view === 'penalties' && (
        <section className="ac-view"><Panel title="Quyết định xử lý" note="Chỉ được tạo từ hồ sơ đã xác nhận; mọi quyết định đều có lý do và nhật ký.">
          <div className="ac-scroll"><table className="ac-table">
            <thead><tr><th>Mã</th><th>Hồ sơ</th><th>Thí sinh</th><th>Hình thức</th><th>Người xử lý</th><th>Trạng thái</th><th>Ngày tạo</th></tr></thead>
            <tbody><Rows cols={7} data={penalties.data?.penalties} error={penalties.error} empty="Chưa có quyết định xử lý.">{items => items.map(item => (
              <tr key={item.id}>
                <td>#{item.id}</td><td>#{item.case_id}</td><td translate="no">{item.user}</td>
                <td>{item.kind === 'DISQUALIFY' ? 'Loại khỏi kỳ thi' : 'Cảnh cáo'}</td>
                <td translate="no">{item.issued_by}</td>
                <td><Badge status={item.revoked ? 'ĐÃ THU HỒI' : 'CÒN HIỆU LỰC'} /></td>
                <td>{when(item.created_at)}</td>
              </tr>
            ))}</Rows></tbody>
          </table></div>
        </Panel></section>
      )}

      {view === 'appeals' && (
        <section className="ac-view"><Panel title="Kháng nghị" note="Người ban hành quyết định không được tự xét kháng nghị của chính mình.">
          <div className="ac-scroll"><table className="ac-table">
            <thead><tr><th>Mã</th><th>Hồ sơ</th><th>Thí sinh</th><th>Lý do</th><th>Trạng thái</th><th></th></tr></thead>
            <tbody><Rows cols={6} data={appeals.data?.appeals} error={appeals.error} empty="Chưa có khiếu nại.">{items => items.map(item => (
              <tr key={item.id}>
                <td>#{item.id}</td><td>#{item.case_id}</td><td translate="no">{item.appellant}</td><td translate="no">{item.reason}</td>
                <td><Badge status={item.status} /></td>
                <td>{item.status === 'OPEN' ? <button type="button" onClick={() => setOpenAppeal(item)}>Xét kháng nghị</button> : <span translate="no">{item.decision || '—'}</span>}</td>
              </tr>
            ))}</Rows></tbody>
          </table></div>
        </Panel></section>
      )}

      {view === 'settings' && <section className="ac-view"><SettingsView contestKey={contestKey} notify={notify} refresh={refresh} /></section>}

      {view === 'audit' && (
        <section className="ac-view"><Panel title="Nhật ký kiểm toán" note="Lịch sử thay đổi chính sách, quét, xác nhận, xử lý và kháng nghị.">
          <div className="ac-scroll"><table className="ac-table">
            <thead><tr><th>Thời điểm</th><th>Thao tác</th><th>Người thực hiện</th><th>Đối tượng</th><th>Chi tiết</th></tr></thead>
            <tbody><Rows cols={5} data={audit.data?.audit} error={audit.error} empty="Chưa có hoạt động được ghi nhận.">{items => items.map(item => (
              <tr key={item.id}>
                <td>{when(item.created_at)}</td>
                <td translate="no">{item.action.replaceAll('_', ' ')}</td>
                <td translate="no">{item.actor}</td>
                <td translate="no">{item.target_type ? `${item.target_type} #${item.target_id}` : '—'}</td>
                <td translate="no">{item.details || '—'}</td>
              </tr>
            ))}</Rows></tbody>
          </table></div>
        </Panel></section>
      )}

      {openCase !== null && <EvidenceDialog contestKey={contestKey} caseId={openCase} notify={notify} onDone={refresh} onClose={() => setOpenCase(null)} />}
      {openAppeal && <AppealDialog contestKey={contestKey} appeal={openAppeal} notify={notify} onDone={refresh} onClose={() => setOpenAppeal(null)} />}
    </>
  );
}

export default function ContestAntiCheat() {
  return (
    <ContestAdminLayout active="anti-cheat" title="Chống gian lận" subtitle={() => 'Quét bài nộp, xem bằng chứng và xử lý hồ sơ nghi vấn'} mainClassName="ac-page">
      {key => <AntiCheat contestKey={key} />}
    </ContestAdminLayout>
  );
}

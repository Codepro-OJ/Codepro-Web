import { useEffect, useState, type CSSProperties } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { isWorkerUp, verdictClass, type JudgeWorker } from '@/features/admin-system/model';
import { useSystem } from '@/features/admin-system/useSystem';
import type { ApiList, Submission } from '@/features/problem/model';
import { api, useApi } from '@/lib/api';
import { formatMemory, formatTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Bảng Quản Trị Hệ Thống | CodeProOJ Admin - CodeProOJ Standard',
  aliases: ['admin/index'],
  css: [
    '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
    '/frontend/css/global/common.css', '/frontend/css/global/icons.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/admin/dashboard.css', '/frontend/css/pages/admin-system-dashboard.css',
    '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

interface Overview {
  total_users: number;
  total_problems: number;
  published_problems: number;
  total_submissions: number;
  today_submissions: number;
  ac_rate: number;
  active_contests: number;
  total_contests: number;
  pending_clarifications: number;
  queue_size: number;
}

interface Clarification {
  id: number;
  user: string;
  problem_code?: string | null;
  contest_key?: string | null;
  question: string;
  answer?: string;
}

const BOX: CSSProperties = { background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)', borderRadius: 10, padding: '1rem' };
const BOX_TITLE: CSSProperties = { fontSize: '.82rem', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '.4rem' };
const INPUT: CSSProperties = { flex: 1, minWidth: 0, background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 6, color: 'var(--color-text)', padding: '.45rem .75rem', fontSize: '.85rem', outline: 'none' };

/** Rejudge by submission, problem or contest. `onDone` refreshes the dashboard. */
function RejudgeCenter({ onDone }: { onDone: () => void }) {
  const [id, setId] = useState('');
  const [problem, setProblem] = useState('');
  const [contest, setContest] = useState('');
  const [message, setMessage] = useState<{ text: string; color: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function rejudge(path: string, pending: string, question?: string) {
    if (question && !confirm(t(question))) return;
    setBusy(true);
    setMessage({ text: `⏳ ${pending}`, color: 'var(--color-info)' });
    try {
      const result = await api(path, { method: 'POST' });
      setMessage({ text: `✓ ${result?.data?.message || (result?.status === 'QUEUED' ? `Bài #${result.submission_id} đã được đưa vào hàng đợi chấm lại.` : 'Đã gửi yêu cầu chấm lại.')}`, color: 'var(--color-success)' });
      onDone();
    } catch (error) {
      setMessage({ text: `Lỗi: ${(error as Error).message}`, color: 'var(--color-danger)' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel-box">
      <div className="panel-hdr"><h3><span>🔄</span> Công Cụ Chấm Lại</h3></div>
      <div className="panel-bdy" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <form style={BOX} onSubmit={event => { event.preventDefault(); if (!id.trim()) return alert(t('Vui lòng nhập ID bài nộp!')); void rejudge(`/api/v2/rejudge/${encodeURIComponent(id.trim())}`, `Đang gửi yêu cầu rejudge bài #${id.trim()}...`); }}>
          <label htmlFor="rejudgeInput" style={{ ...BOX_TITLE, display: 'block' }}>1. Chấm lại theo mã bài nộp</label>
          <div style={{ display: 'flex', gap: '.5rem' }}>
            <input id="rejudgeInput" type="number" min={1} placeholder="Nhập ID bài nộp (ví dụ: 15)" style={INPUT} value={id} onChange={event => setId(event.target.value)} />
            <button type="submit" disabled={busy} className="btn-top btn-top-primary" style={{ padding: '.45rem 1rem', fontSize: '.85rem' }}>Rejudge</button>
          </div>
        </form>
        <form style={BOX} onSubmit={event => {
          event.preventDefault();
          const code = problem.trim().toUpperCase();
          if (!code) return alert(t('Vui lòng nhập mã bài tập!'));
          void rejudge(`/api/v2/rejudge/problem/${encodeURIComponent(code)}`, `Đang chạy rejudge toàn bộ bài ${code}...`, `Bạn có chắc chắn muốn rejudge TOÀN BỘ bài nộp của bài toán ${code}?`);
        }}>
          <label htmlFor="rejudgeProbInput" style={{ ...BOX_TITLE, display: 'block' }}>2. Chấm lại toàn bộ bài tập</label>
          <div style={{ display: 'flex', gap: '.5rem' }}>
            <input id="rejudgeProbInput" type="text" placeholder="Nhập mã bài (ví dụ: SUMA, MAXSUM)" style={{ ...INPUT, textTransform: 'uppercase' }} value={problem} onChange={event => setProblem(event.target.value)} />
            <button type="submit" disabled={busy} className="btn-top btn-top-secondary" style={{ padding: '.45rem 1rem', fontSize: '.85rem', background: 'var(--color-primary)', color: 'var(--color-on-primary)', borderColor: 'var(--color-primary)' }}><Icon name="bolt" /> Rejudge All</button>
          </div>
        </form>
        <form style={BOX} onSubmit={event => {
          event.preventDefault();
          const slug = contest.trim();
          if (!slug) return alert(t('Vui lòng nhập mã kỳ thi (slug)!'));
          void rejudge(`/api/v2/rejudge/contest/${encodeURIComponent(slug)}`, `Đang chạy rejudge toàn bộ kỳ thi ${slug}...`, `Bạn có chắc chắn muốn rejudge TOÀN BỘ bài nộp của kỳ thi ${slug}?`);
        }}>
          <label htmlFor="rejudgeContestInput" style={{ ...BOX_TITLE, display: 'block' }}>3. Chấm lại kỳ thi (rejudge contest)</label>
          <div style={{ display: 'flex', gap: '.5rem' }}>
            <input id="rejudgeContestInput" type="text" placeholder="Nhập mã kỳ thi (slug, ví dụ: hsg-tin-2026)" style={INPUT} value={contest} onChange={event => setContest(event.target.value)} />
            <button type="submit" disabled={busy} className="btn-top btn-top-secondary" style={{ padding: '.45rem 1rem', fontSize: '.85rem', background: 'var(--color-accent)', color: 'var(--color-on-primary)', borderColor: 'var(--color-accent)' }}><Icon name="trophy" /> Rejudge Contest</button>
          </div>
        </form>
        {message && <div role="status" style={{ fontSize: '.82rem', padding: '.5rem', borderRadius: 6, color: message.color, background: 'rgba(0,0,0,0.3)' }}>{message.text}</div>}
      </div>
    </div>
  );
}

function ClarificationItem({ item, onAnswered }: { item: Clarification; onAnswered: () => void }) {
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const topic = item.problem_code || (item.contest_key ? `Kỳ thi ${item.contest_key}` : 'Chung');

  async function send() {
    if (!answer.trim()) return alert(t('Vui lòng nhập nội dung câu trả lời!'));
    setBusy(true);
    try {
      await api(`/api/v2/clarification/${item.id}/answer`, { method: 'POST', body: { answer: answer.trim(), is_public: true } });
      alert(t('Đã trả lời khiếu nại thành công!'));
      onAnswered();
    } catch (error) {
      alert(`${t('Không thể trả lời câu hỏi')}: ${(error as Error).message}`);
      setBusy(false);
    }
  }

  return (
    <div style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)', borderRadius: 8, padding: '.85rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.35rem', gap: '.5rem' }}>
        <div style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '.88rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
          <Icon name="user" /> <span translate="no">{item.user}</span> <span style={{ fontSize: '.75rem', color: 'var(--color-text-muted)', fontWeight: 'normal' }}>{`hỏi về [${topic}]`}</span>
        </div>
        <span style={{ fontSize: '.75rem', color: 'var(--color-danger)', fontWeight: 700 }}>Chưa trả lời</span>
      </div>
      <div style={{ color: 'var(--color-text-secondary)', fontSize: '.84rem', marginBottom: '.65rem', background: 'rgba(255,255,255,.02)', padding: '.4rem .6rem', borderRadius: 4 }} translate="no">{`"${item.question}"`}</div>
      <form style={{ display: 'flex', gap: '.5rem' }} onSubmit={event => { event.preventDefault(); void send(); }}>
        <input type="text" aria-label={`Trả lời ${item.user}`} placeholder="Nhập câu trả lời cho thí sinh..." value={answer} onChange={event => setAnswer(event.target.value)}
          style={{ flex: 1, minWidth: 0, background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 6, color: 'var(--color-text)', padding: '.35rem .65rem', fontSize: '.8rem', outline: 'none' }} />
        <button type="submit" disabled={busy} className="btn-top btn-top-primary" style={{ padding: '.35rem .75rem', fontSize: '.78rem' }}>Trả lời</button>
      </form>
    </div>
  );
}

function AnnounceModal({ text, active, onClose, onSave, saving }: { text: string; active: boolean; onClose: () => void; onSave: (text: string, active: boolean) => void; saving: boolean }) {
  const [message, setMessage] = useState(text);
  const [shown, setShown] = useState(active);
  return (
    <Modal label="Cập nhật Thông Báo Toàn Sàn" onClose={onClose} className="modal-content">
      <div className="modal-header">
        <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--color-text)' }}><Icon name="bell" /> Cập nhật Thông Báo Toàn Sàn</h3>
        <button type="button" onClick={onClose} aria-label="Đóng" style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: '1.25rem', cursor: 'pointer' }}>&times;</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label htmlFor="announceText" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '.35rem' }}>Nội dung banner thông báo</label>
          <textarea id="announceText" rows={3} placeholder="Nhập nội dung thông báo..." value={message} onChange={event => setMessage(event.target.value)}
            style={{ width: '100%', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 6, color: 'var(--color-text)', padding: '.6rem', fontSize: '.85rem', boxSizing: 'border-box', outline: 'none' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
          <input type="checkbox" id="announceActive" checked={shown} onChange={event => setShown(event.target.checked)} />
          <label htmlFor="announceActive" style={{ fontSize: '.85rem', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>Hiển thị banner cho tất cả người dùng</label>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.5rem', marginTop: '.5rem' }}>
          <button type="button" onClick={onClose} className="btn-top btn-top-secondary">Hủy</button>
          <button type="button" onClick={() => onSave(message.trim(), shown)} disabled={saving} className="btn-top btn-top-primary">{saving ? '⏳ Đang lưu...' : 'Lưu & Phát sóng'}</button>
        </div>
      </div>
    </Modal>
  );
}

function Dashboard() {
  const overview = useApi<{ data: Overview }>('/api/v2/admin/overview');
  const submissions = useApi<ApiList<Submission>>('/api/v2/submissions?page_size=10', ['submissions']);
  const clarifications = useApi<{ data: { objects: Clarification[] } }>('/api/v2/clarifications');
  const workers = useApi<{ workers: JudgeWorker[] }>('/api/v1/admin/judge/workers');
  const system = useSystem();
  const [announcing, setAnnouncing] = useState(false);
  const [rejudging, setRejudging] = useState<number | null>(null);

  const reloaders = [overview.reload, submissions.reload, clarifications.reload, workers.reload, system.reload];
  const refreshAll = () => reloaders.forEach(reload => void reload());
  useEffect(() => {
    const timer = setInterval(() => reloaders.forEach(reload => void reload()), 10000);
    return () => clearInterval(timer);
    // The reload functions only change with their (constant) paths.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, reloaders);

  async function rejudgeRow(id: number) {
    setRejudging(id);
    try {
      await api(`/api/v2/rejudge/${id}`, { method: 'POST' });
      void submissions.reload();
    } catch (error) {
      alert(`${t('Lỗi')}: ${(error as Error).message}`);
    } finally {
      setRejudging(null);
    }
  }

  const stats = overview.data?.data;
  const state = system.state;
  const maintenance = Boolean(state?.maintenance_mode);
  const workerList = workers.data?.workers;
  const online = workerList?.filter(isWorkerUp).length ?? 0;
  const pending = (clarifications.data?.data.objects || []).filter(item => !item.answer);
  const subs = submissions.data?.data.objects;
  const value = (number?: number) => number ?? '—';

  return (
    <>
      <div className="admin-topbar">
        <div className="topbar-title">
          <h1>Bảng Điều Khiển Quản Trị</h1>
          <p>Giám sát máy chấm, quản lý kho bài tập, kỳ thi và phân quyền thành viên theo chuẩn CodeProOJ.</p>
        </div>
        <div className="topbar-actions">
          <div className="pulse-pill" role="status">
            <span className="live-dot" style={workers.error ? { background: '#ef4444', boxShadow: 'none' } : undefined} />
            <span>{workers.error ? 'Judge Server OFFLINE' : workerList ? 'Judge Server ONLINE' : 'Đang kiểm tra Judge...'}</span>
          </div>
          <a href="/admin/menu" className="btn-top" style={{ background: 'rgba(220, 38, 38, 0.2)', color: 'var(--color-danger)', border: '1px solid rgba(239, 68, 68, 0.4)', textDecoration: 'none' }} title="Mở Menu Quản Trị Hệ Thống">
            <Icon name="apps" /> Menu Admin
          </a>
          <a href="/admin/organizations" className="btn-top" style={{ background: 'color-mix(in srgb, var(--color-accent) 20%, transparent)', color: 'var(--color-accent)', border: '1px solid color-mix(in srgb, var(--color-accent) 40%, transparent)', textDecoration: 'none' }} title="Quản lý Tổ chức">
            <Icon name="shield" /> Quản trị Tổ chức
          </a>
          <button type="button" onClick={() => setAnnouncing(true)} disabled={!state} className="btn-top btn-top-secondary"><Icon name="bell" /> Thông báo toàn sàn</button>
          <a href="/frontend/html/home/index.html" className="btn-top btn-top-secondary" target="_blank" rel="noopener"><Icon name="globe" /> Xem Trang chủ</a>
        </div>
      </div>

      <div style={{ background: 'var(--color-card)', border: '1px solid var(--color-border-subtle)', borderRadius: 12, padding: '.85rem 1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '.8rem', fontWeight: 700, color: 'var(--color-text-muted)', marginRight: '.5rem' }}>Thao tác nhanh:</span>
        <a href="/admin/organizations" className="btn-act" style={{ background: '#581c87', color: '#f3e8ff', borderColor: '#7e22ce', textDecoration: 'none' }}><Icon name="shield" /> Quản trị Tổ chức</a>
        <a href="/admin/problems/create" className="btn-act" style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)', borderColor: 'var(--color-primary)' }}><Icon name="plus" /> Tạo bài tập mới</a>
        <a href="/admin/contests/create" className="btn-act" style={{ background: 'var(--color-bg-secondary)', color: 'var(--color-text)' }}><Icon name="trophy" /> Tạo kỳ thi mới</a>
        <a href="/admin/anti-cheat" className="btn-act" style={{ background: '#17335d', color: '#dbeafe', borderColor: '#315689' }}><Icon name="shield" /> Bot chống gian lận</a>
        <button type="button" onClick={() => setAnnouncing(true)} disabled={!state} className="btn-act"><Icon name="bell" /> Cập nhật Banner thông báo</button>
        <button type="button" disabled={system.busy !== null} onClick={() => system.run({ action: 'flush_cache' }, 'Bạn có chắc muốn dọn dẹp sạch cache và hàng đợi hệ thống?')} className="btn-act">Xóa Cache hệ thống</button>
        <button type="button" disabled={!state || system.busy !== null}
          onClick={() => system.run({ action: 'toggle_maintenance', enabled: !maintenance }, `Bạn có chắc chắn muốn ${maintenance ? 'TẮT bảo trì và mở lại sàn thi' : 'BẬT chế độ bảo trì toàn hệ thống'}?`)}
          className={`btn-act${maintenance ? '' : ' btn-act-danger'}`} style={maintenance ? { background: '#065f46', color: '#34d399', borderColor: '#059669' } : undefined}>
          {maintenance ? 'Tắt Bảo trì' : 'Bật Bảo trì'}
        </button>
        {state && <span className="badge-v" style={maintenance ? { background: '#7f1d1d', color: '#fca5a5' } : { background: '#065f46', color: '#34d399' }}>{maintenance ? 'BẢO TRÌ' : 'LIVE'}</span>}
      </div>
      {overview.error && <p role="alert" style={{ color: 'var(--color-danger)' }}>{`⚠ ${overview.error.message}`}</p>}

      <div className="stat-row">
        <div className="stat-card sc-blue">
          <div className="sc-hdr"><span><Icon name="users" /> Tổng thành viên</span><span>USERS</span></div>
          <div className="sc-val">{value(stats?.total_users)}</div>
          <div className="sc-sub">Tài khoản đăng ký trên hệ thống</div>
        </div>
        <div className="stat-card sc-green">
          <div className="sc-hdr"><span><Icon name="book" /> Kho bài tập</span><span>PROBLEMS</span></div>
          <div className="sc-val">{value(stats?.total_problems)}</div>
          <div className="sc-sub">{stats ? `${stats.published_problems} đã xuất bản • ${stats.total_problems - stats.published_problems} nháp` : 'Đã xuất bản / Bản nháp'}</div>
        </div>
        <div className="stat-card sc-teal">
          <div className="sc-hdr"><span><Icon name="trophy" /> Kỳ thi diễn ra</span><span>CONTESTS</span></div>
          <div className="sc-val">{value(stats?.active_contests)}</div>
          <div className="sc-sub">{`${stats?.total_contests ?? '—'} kỳ thi trên hệ thống`}</div>
        </div>
        <div className="stat-card sc-yellow">
          <div className="sc-hdr"><span><Icon name="document" /> Bài nộp hôm nay</span><span>SUBMISSIONS</span></div>
          <div className="sc-val">{value(stats?.today_submissions)}</div>
          <div className="sc-sub">{`Tỉ lệ AC: ${stats?.ac_rate ?? '—'}%`}</div>
        </div>
        <div className="stat-card sc-purple">
          <div className="sc-hdr"><span><Icon name="judge" /> Cụm máy chấm</span><span>WORKERS</span></div>
          <div className="sc-val" style={{ color: 'var(--color-accent)' }}>{workerList ? `${online}/${workerList.length} Nodes` : '—'}</div>
          <div className="sc-sub">{`Hàng đợi: ${stats?.queue_size ?? '—'} bài chờ`}</div>
        </div>
        <div className="stat-card sc-red">
          <div className="sc-hdr"><span><Icon name="send" /> Khiếu nại / Hỏi</span><span>TICKETS</span></div>
          <div className="sc-val" style={{ color: 'var(--color-danger)' }}>{value(stats?.pending_clarifications)}</div>
          <div className="sc-sub">Thắc mắc thí sinh cần trả lời</div>
        </div>
      </div>

      <div className="admin-grid-2">
        <div className="panel-box">
          <div className="panel-hdr">
            <h3><Icon name="judge" /> Trạng thái Cụm Máy chấm Judge</h3>
            <a href="/admin/judge" style={{ color: 'var(--color-primary)', fontSize: '.8rem', textDecoration: 'none', fontWeight: 600 }}>Xem chi tiết &rarr;</a>
          </div>
          <div className="panel-bdy">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.6rem', maxHeight: 300, overflowY: 'auto', paddingRight: '.25rem' }}>
              {workers.error ? <p role="alert" style={{ color: 'var(--color-danger)', margin: 0 }}>{`Không kết nối được Judge Manager: ${workers.error.message}`}</p>
                : !workerList ? <p role="status" style={{ margin: 0, color: 'var(--color-text-dim)' }}>Đang tải...</p>
                  : !workerList.length ? <p style={{ margin: 0 }}>Chưa có worker đang kết nối.</p>
                    : workerList.map(worker => (
                      <div key={worker.id} className="node-card">
                        <div className="node-info">
                          <h4 translate="no">{`${isWorkerUp(worker) ? '🟢' : '🔴'} ${worker.name}`}</h4>
                          <div className="node-meta">{`${(worker.supported_languages || []).slice(0, 3).join(', ') || '—'} · ${worker.active_jobs || 0} active jobs · ${worker.memory_limit || 0} MB`}</div>
                        </div>
                        <span className="badge-v">{worker.status}</span>
                      </div>
                    ))}
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '.5rem', fontSize: '.82rem', color: 'var(--color-text-muted)', paddingTop: '.75rem', borderTop: '1px solid var(--color-border-subtle)' }}>
              <span>Cổng dịch vụ: <strong style={{ color: 'var(--color-text)' }}>9999</strong></span>
              <span>Hàng đợi: <strong style={{ color: 'var(--color-success)' }}>{`${stats?.queue_size ?? '—'} bài chờ`}</strong></span>
              <span>Tổng lượt nộp: <strong style={{ color: 'var(--color-primary)' }}>{value(stats?.total_submissions)}</strong></span>
            </div>
          </div>
        </div>
        <RejudgeCenter onDone={refreshAll} />
      </div>

      <div className="panel-box" style={{ marginBottom: '1.5rem' }}>
        <div className="panel-hdr">
          <h3><Icon name="document" /> Luồng bài nộp mới nhất toàn hệ thống (Live Submissions)</h3>
          <a href="/admin/submissions" style={{ color: 'var(--color-primary)', fontSize: '.8rem', textDecoration: 'none', fontWeight: 600 }}>Xem tất cả bài nộp &rarr;</a>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-tbl">
            <thead>
              <tr>
                <th style={{ width: 70 }}>Mã #</th><th>Thí sinh</th><th>Bài toán</th><th>Phán quyết</th><th>Điểm</th>
                <th>Thời gian</th><th>Bộ nhớ</th><th>Ngôn ngữ</th><th>Thời điểm</th><th style={{ textAlign: 'center' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {submissions.error ? <tr><td colSpan={10} role="alert" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-danger)' }}>{`⚠ ${submissions.error.message}`}</td></tr>
                : !subs ? <tr><td colSpan={10} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--color-text-dim)' }}>Đang tải dữ liệu bài nộp...</td></tr>
                  : !subs.length ? <tr><td colSpan={10} style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-dim)' }}>Chưa có bài nộp nào.</td></tr>
                    : subs.map(sub => (
                      <tr key={sub.id}>
                        <td><a href={`/submissions/${sub.id}`} style={{ color: 'var(--color-primary)', fontFamily: 'monospace', fontWeight: 700 }}>{`#${sub.id}`}</a></td>
                        <td><a href={`/profile/${encodeURIComponent(sub.user)}`} style={{ color: 'var(--color-text)', fontWeight: 600, textDecoration: 'none' }} translate="no">{sub.user}</a></td>
                        <td><a href={`/problems/${encodeURIComponent(sub.problem)}`} style={{ color: 'var(--color-primary)', textDecoration: 'none' }} translate="no">{sub.problem}</a></td>
                        <td><span className={`badge-v ${verdictClass(sub.result)}`}>{sub.result || 'Pending'}</span></td>
                        <td style={{ fontWeight: 700, color: sub.result === 'AC' ? 'var(--color-success)' : 'var(--color-danger)' }}>{sub.points ?? '—'}</td>
                        <td style={{ fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>{formatTime(sub.time)}</td>
                        <td style={{ fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>{formatMemory(sub.memory)}</td>
                        <td><span style={{ fontFamily: 'monospace', fontSize: '.78rem', background: 'rgba(255,255,255,.05)', padding: '.15rem .45rem', borderRadius: 4 }} translate="no">{sub.language}</span></td>
                        <td style={{ color: 'var(--color-text-dim)', fontSize: '.78rem' }}>{sub.date ? new Date(sub.date).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—'}</td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '.35rem', justifyContent: 'center' }}>
                            <button type="button" onClick={() => rejudgeRow(sub.id)} disabled={rejudging === sub.id} className="btn-act" title="Chấm lại" aria-label={`Chấm lại bài #${sub.id}`}><Icon name="refresh" size="13px" /></button>
                            <a href={`/submissions/${sub.id}`} className="btn-act" title="Xem code" aria-label={`Xem code bài #${sub.id}`}><Icon name="eye" size="13px" /></a>
                          </div>
                        </td>
                      </tr>
                    ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel-box">
        <div className="panel-hdr">
          <h3><span><Icon name="send" /> </span> Thắc mắc &amp; Khiếu nại từ thí sinh</h3>
          <span style={{ fontSize: '.8rem', color: 'var(--color-text-muted)' }}>{`${pending.length} câu hỏi chưa trả lời`}</span>
        </div>
        <div className="panel-bdy">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
            {clarifications.error ? <p role="alert" style={{ color: 'var(--color-danger)', margin: 0 }}>{`⚠ ${clarifications.error.message}`}</p>
              : !clarifications.data ? <p role="status" style={{ margin: 0, color: 'var(--color-text-dim)' }}>Đang tải...</p>
                : !pending.length ? <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--color-text-dim)', fontSize: '.85rem' }}>✓ Tất cả khiếu nại và thắc mắc của thí sinh đã được giải quyết!</div>
                  : pending.slice(0, 5).map(item => <ClarificationItem key={item.id} item={item} onAnswered={() => { void clarifications.reload(); void overview.reload(); }} />)}
          </div>
        </div>
      </div>

      {announcing && state && (
        <AnnounceModal text={state.global_announcement || ''} active={state.announcement_active !== false} saving={system.busy === 'set_announcement'} onClose={() => setAnnouncing(false)}
          onSave={async (message, active) => { if (await system.run({ action: 'set_announcement', message, active })) setAnnouncing(false); }} />
      )}
    </>
  );
}

export default function AdminDashboard() {
  return <AdminLayout active="/admin"><Dashboard /></AdminLayout>;
}

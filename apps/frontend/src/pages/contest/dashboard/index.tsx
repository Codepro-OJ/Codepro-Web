import { useState, type FormEvent } from 'react';
import { Navbar } from '@/components/Navbar';
import { askClarification, joinContest, leaveContest, useNow } from '@/features/contest/actions';
import { clockTime, contestApi, contestCss, formatCountdown, type Clarification, type ContestSubmissionRow, type Ranking, type V1 } from '@/features/contest/model';
import { Announcements, emptyStyle, errorStyle, ProblemsTable, RankingTable, SubmissionsTable, useDashboard } from '@/features/contest/tables';
import { useApi } from '@/lib/api';
import { getUser, loginUrl } from '@/lib/auth';
import { formatDate, query } from '@/lib/format';
import { t } from '@/lib/i18n';
import { usePageTitle, type PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bảng Điều Khiển Cuộc Thi | CodeProOJ', css: contestCss() };

type Tab = 'problems' | 'ranking' | 'submissions' | 'announcements' | 'clarifications';
const TABS: [Tab, string][] = [['problems', 'Bài tập'], ['ranking', 'Xếp hạng'], ['submissions', 'Bài nộp'], ['announcements', 'Thông báo'], ['clarifications', 'Hỏi đáp']];
const STATUS: Record<string, [string, string]> = { RUNNING: ['ĐANG THI', 'running'], UPCOMING: ['SẮP MỞ', 'upcoming'], FINISHED: ['ĐÃ KẾT THÚC', 'finished'] };
const heading = { fontSize: '1.25rem', color: 'var(--color-text)', fontWeight: 700 };
const headRow = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', gap: '1rem', flexWrap: 'wrap' as const };
const smallBtn = { fontSize: '0.85rem', padding: '0.4rem 0.85rem' };

function RankingTab({ contestKey }: { contestKey: string }) {
  const { data, error, loading, reload } = useApi<V1<Ranking>>(contestApi(contestKey, '/ranking'), ['submissions']);
  return (
    <div className="card" style={{ padding: '1.5rem' }}>
      <div style={headRow}>
        <h3 style={heading}>Bảng xếp hạng thời gian thực</h3>
        <button type="button" className="btn btn-secondary" style={smallBtn} disabled={loading} onClick={reload}>Làm mới</button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        {error ? <div role="alert" style={errorStyle}>{`Lỗi tải bảng điểm: ${error.message}`}</div>
          : data ? <RankingTable contestKey={contestKey} ranking={data.data} />
          : <div role="status" style={emptyStyle}>Đang tải bảng điểm...</div>}
      </div>
    </div>
  );
}

function SubmissionsTab({ contestKey }: { contestKey: string }) {
  const { data, error, loading, reload } = useApi<V1<ContestSubmissionRow[]>>(contestApi(contestKey, '/submissions'), ['submissions']);
  return (
    <div className="card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
      <div style={headRow}>
        <h3 style={heading}>Lịch sử bài nộp trong cuộc thi</h3>
        <button type="button" className="btn btn-secondary" style={smallBtn} disabled={loading} onClick={reload}>Cập nhật</button>
      </div>
      <SubmissionsTable contestKey={contestKey} rows={data?.data || []} error={error} loading={loading} />
    </div>
  );
}

function ClarificationsTab({ contestKey, problems }: { contestKey: string; problems: { letter: string; code: string; name: string }[] }) {
  const { data, error, loading, reload } = useApi<{ data: { objects: Clarification[] } }>(`/api/v2/clarifications?contest=${encodeURIComponent(contestKey)}`);
  const [problem, setProblem] = useState('');
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const items = data?.data.objects || [];

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!question.trim() || sending) return;
    setSending(true);
    try {
      await askClarification(contestKey, question.trim(), problem);
      setQuestion('');
      alert(t('Đã gửi câu hỏi thắc mắc tới ban giám khảo!'));
      void reload();
    } catch (sendError) {
      alert(t('Gửi câu hỏi thất bại: ') + (sendError as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="card" style={{ padding: '1.5rem' }}>
      <div style={{ ...headRow, marginBottom: '1rem' }}><h3 style={heading}>HỎI ĐÁP &amp; THẮC MẮC</h3></div>
      <form onSubmit={submit} style={{ marginBottom: '2rem', background: 'var(--color-bg-secondary)', padding: '1.25rem', borderRadius: 8, border: '1px solid var(--color-border-subtle)' }}>
        <div style={{ fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-primary)' }}>Gửi câu hỏi thắc mắc đề bài:</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(140px, 160px) 1fr auto', gap: '0.75rem', alignItems: 'center' }}>
          <select aria-label="Bài tập" className="btn btn-secondary" style={{ height: 42, textAlign: 'left' }} value={problem} onChange={event => setProblem(event.target.value)}>
            <option value="">Chung (Toàn bộ đề)</option>
            {problems.map(item => <option key={item.code} value={item.code}>{`Bài ${item.letter} - ${item.name}`}</option>)}
          </select>
          <input type="text" aria-label="Câu hỏi" placeholder="Nhập câu hỏi ngắn gọn, rõ ràng..." className="btn btn-secondary" style={{ height: 42, textAlign: 'left', cursor: 'text' }}
            required value={question} onChange={event => setQuestion(event.target.value)} />
          <button type="submit" className="btn btn-primary" style={{ height: 42 }} disabled={sending}>{sending ? 'Đang gửi...' : 'Gửi câu hỏi'}</button>
        </div>
      </form>
      {error && <div role="alert" style={errorStyle}>{`Lỗi tải câu hỏi: ${error.message}`}</div>}
      {!error && !items.length && <div style={{ ...emptyStyle, padding: '1.5rem' }}>{loading ? 'Đang tải...' : 'Chưa có thắc mắc nào được công bố.'}</div>}
      {items.map(item => (
        <div key={item.id} style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)', borderRadius: 8, padding: '1.25rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem', gap: '1rem' }}>
            <span><strong>Bài:</strong> <span translate="no">{item.problem_code || 'Chung'}</span> • Thí sinh: <span translate="no">{item.user}</span></span>
            <span>{formatDate(item.date)}</span>
          </div>
          <div style={{ color: 'var(--color-text)', fontWeight: 600, marginBottom: '0.5rem', whiteSpace: 'pre-wrap' }}>❓ <span translate="no">{item.question}</span></div>
          <div style={{ background: 'rgba(56, 189, 248, 0.08)', borderLeft: '3px solid #38bdf8', padding: '0.75rem 1rem', color: 'var(--color-text)', fontSize: '0.95rem', borderRadius: '0 4px 4px 0', whiteSpace: 'pre-wrap' }}>
            💡 <strong>Ban Giám khảo:</strong> {item.answer ? <span translate="no">{item.answer}</span> : 'Chưa có câu trả lời.'}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ContestDashboard() {
  const [contestKey] = useState(() => query('contest'));
  const [tab, setTab] = useState<Tab>('problems');
  const [busy, setBusy] = useState(false);
  const { data, error, loading, reload } = useDashboard(contestKey);
  const now = useNow();
  const d = data?.data;
  const contest = d?.contest;
  usePageTitle(contest ? `${contest.name} | CodeProOJ` : meta.title);

  const start = contest ? Date.parse(contest.start_time) : 0;
  const end = contest ? Date.parse(contest.end_time) : 0;
  const progress = contest ? Math.min(100, Math.max(0, Math.floor((now - start) / (end - start) * 100))) || 0 : 0;
  const [statusText, statusClass] = STATUS[contest?.status || 'RUNNING'];

  const join = async () => {
    if (!getUser()) {
      alert(t('Vui lòng đăng nhập trước khi tham gia cuộc thi!'));
      return location.assign(loginUrl());
    }
    setBusy(true);
    if (await joinContest(contestKey, contest?.name || contestKey)) await reload();
    setBusy(false);
  };
  const leave = async () => {
    setBusy(true);
    if (await leaveContest(contestKey, contest?.name || contestKey)) await reload();
    setBusy(false);
  };

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
        <div className="contest-hero-card">
          <div className="contest-hero-top">
            <div className="contest-title-wrap">
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.35rem' }}>
                {contest && <span className={`contest-badge-status c-status-${statusClass}`}>{statusText}</span>}
                {contest && <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Mã: <span translate="no">{contest.key}</span></span>}
              </div>
              <h1 translate={contest ? 'no' : undefined}>{contest?.name || (error ? 'Không mở được cuộc thi' : 'Đang tải cuộc thi...')}</h1>
              <p style={{ color: error ? 'var(--color-danger)' : 'var(--color-text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }} role={error ? 'alert' : undefined} translate={contest ? 'no' : undefined}>
                {error ? error.message : contest?.description}
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              {d && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
                  {d.is_registered ? (
                    <>
                      <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-success)', border: '1px solid rgba(16, 185, 129, 0.35)', padding: '0.28rem 0.75rem', borderRadius: 9999, fontSize: '0.8rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} /> Đã tham gia kỳ thi
                      </span>
                      <button type="button" className="btn" disabled={busy} onClick={leave} style={{ background: 'rgba(239, 68, 68, 0.15)', color: 'var(--color-danger)', border: '1px solid rgba(239, 68, 68, 0.35)', fontSize: '0.85rem', padding: '0.45rem 1rem', borderRadius: 8, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        {busy ? 'Đang rời...' : 'Rời cuộc thi'}
                      </button>
                    </>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                      {d.active_other_contest && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-warning)', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.25)', padding: '0.35rem 0.75rem', borderRadius: 6 }}>
                          ⚠️ Đang tham gia: <strong translate="no">{d.active_other_contest.name}</strong>
                        </div>
                      )}
                      <button type="button" className="btn btn-primary" disabled={busy} onClick={join} style={{ fontSize: '0.85rem', padding: '0.45rem 1.1rem', borderRadius: 8, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                          {busy ? 'Đang đăng ký...' : d.active_other_contest ? 'Chuyển sang cuộc thi này' : 'Tham gia cuộc thi'}
                      </button>
                    </div>
                  )}
                </div>
              )}
              <div className="contest-timer-card">
                <div className="contest-timer-label">Thời gian còn lại</div>
                <div className="contest-timer-digits" role="timer">{contest ? formatCountdown(end - now) : '--:--:--'}</div>
              </div>
            </div>
          </div>
          <div className="contest-timeline-wrap">
            <div className="timeline-info">
              <span>{contest ? clockTime(contest.start_time) : '--:--'}</span>
              <span>Tiến độ kỳ thi</span>
              <span>{contest ? clockTime(contest.end_time) : '--:--'}</span>
            </div>
            <div className="timeline-bar-bg"><div className="timeline-bar-fill" style={{ width: `${progress}%` }} /></div>
          </div>
        </div>

        <nav className="contest-tabs-nav" aria-label="Cuộc thi">
          {TABS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={`contest-tab-item${tab === id ? ' active' : ''}`} aria-current={tab === id ? 'page' : undefined}
              onClick={event => { event.preventDefault(); setTab(id); }}>{label}</a>
          ))}
        </nav>

        {tab === 'problems' && (
          <div className="card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
            <div style={headRow}>
              <h3 style={heading}>Danh sách bài tập</h3>
              <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                Điểm của bạn: <strong style={{ color: 'var(--color-success)', fontSize: '1.1rem' }}>{d?.user_stats.total_score ?? 0}</strong> pts
              </div>
            </div>
            <ProblemsTable contestKey={contestKey} problems={d?.problems || []} error={error} loading={loading} />
          </div>
        )}
        {tab === 'ranking' && <RankingTab contestKey={contestKey} />}
        {tab === 'submissions' && <SubmissionsTab contestKey={contestKey} />}
        {tab === 'announcements' && (
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ ...heading, marginBottom: '1rem' }}>Thông báo từ ban tổ chức</h3>
            <Announcements contestKey={contestKey} />
          </div>
        )}
        {tab === 'clarifications' && <ClarificationsTab contestKey={contestKey} problems={d?.problems || []} />}
      </main>
    </>
  );
}

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navbar } from '@/components/Navbar';
import { contestCss, contestUrl } from '@/features/contest/model';
import { useDashboard } from '@/features/contest/tables';
import type { ApiObject, SubmissionDetail } from '@/features/problem/model';
import { useApi } from '@/lib/api';
import { formatDate, formatMemory, formatTime, query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Kết Quả Bài Nộp | CodeProOJ Submission Result', css: contestCss() };

const POLL_MS = 2000;
const MAX_POLLS = 30;

function verdictHero(result: string, score: ReactNode): [string, string, ReactNode] {
  const v = result.toUpperCase();
  if (v === 'AC') return ['verdict-hero-ac', '✓ ACCEPTED', <>Chúc mừng! Bài làm đạt <strong>{score}</strong> điểm.</>];
  if (v === 'WA') return ['verdict-hero-wa', '✗ WRONG ANSWER', <>Kết quả chưa chính xác trên một số bộ test. Điểm đạt: <strong>{score}</strong>.</>];
  if (v === 'TLE') return ['verdict-hero-wa', '⏱ TIME LIMIT EXCEEDED', <>Chương trình chạy vượt quá giới hạn thời gian quy định. Điểm: <strong>{score}</strong>.</>];
  if (v === 'MLE') return ['verdict-hero-wa', 'MEMORY LIMIT EXCEEDED', 'Chương trình sử dụng vượt quá giới hạn bộ nhớ quy định.'];
  if (v === 'CE') return ['verdict-hero-wa', '⚠️ COMPILATION ERROR', 'Lỗi biên dịch mã nguồn. Vui lòng kiểm tra lại cú pháp.'];
  return ['verdict-hero-wa', `✗ ${v}`, <>Điểm số đạt được: <strong>{score}</strong>.</>];
}

export default function ContestSubmissionResult() {
  const [contestKey] = useState(() => query('contest'));
  const [id] = useState(() => query('id') || query('submission_id'));
  const { data, error, reload } = useApi<ApiObject<SubmissionDetail & { status: string }>>(id ? `/api/v2/submission/${encodeURIComponent(id)}` : null, ['submissions']);
  const dashboard = useDashboard(contestKey).data?.data;
  const problems = dashboard?.problems || [];
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const codeBox = useRef<HTMLDivElement>(null);
  const s = data?.data.object;
  const judging = Boolean(s && s.status !== 'D' && !s.result);
  const problem = problems.find(item => item.code === s?.problem);
  const letter = problem?.letter || s?.problem || '';

  // Poll while the judge works; live invalidation also reloads it.
  const polls = useRef(0);
  useEffect(() => {
    if (!judging || polls.current >= MAX_POLLS) return;
    const timer = setTimeout(() => { polls.current += 1; void reload(); }, POLL_MS);
    return () => clearTimeout(timer);
  }, [judging, data, reload]);

  useEffect(() => {
    if (showCode) codeBox.current?.scrollIntoView({ behavior: 'smooth' });
  }, [showCode]);

  const score = s ? `${s.points ?? 0} / ${problem ? problem.points : '—'}` : '--';
  const cases = [...(s?.test_cases || [])].sort((a, b) => a.case - b.case);
  let hero: [string, string, ReactNode];
  if (!id) hero = ['verdict-hero-wa', 'KHÔNG TÌM THẤY BÀI NỘP', 'Thiếu mã bài nộp trên địa chỉ trang.'];
  else if (error) hero = ['verdict-hero-wa', 'KHÔNG TẢI ĐƯỢC BÀI NỘP', error.message];
  else if (!s || judging) hero = ['verdict-hero-judging', '⏳ ĐANG CHẤM', 'Bài nộp đang được đưa vào sandbox của hệ thống máy chấm...'];
  else hero = verdictHero(s.result || '', score);
  const letterPath = encodeURIComponent(letter || 'A');

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
        <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <a href={contestUrl(contestKey, `/problems/${letterPath}`)} style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>
            ← Quay lại đề bài: <span translate="no">{`Bài ${letter || '…'}`}</span>
          </a>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            <span translate="no">{dashboard?.contest.name || contestKey}</span><span>•</span>
            <a href={contestUrl(contestKey, '/submissions')} style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>Xem tất cả bài nộp</a>
          </div>
        </div>

        <div className="submission-result-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--contest-border)' }}>
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Chi tiết bài nộp</div>
              <h1 style={{ fontSize: '1.75rem', color: 'var(--color-text)', fontWeight: 800, marginTop: '0.25rem' }}>{`Submission #${id || '...'}`}</h1>
            </div>
            <div style={{ textAlign: 'right', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
              <div>Bài: <strong style={{ color: 'var(--color-text)' }} translate="no">{s ? `${letter} - ${problem?.name || s.problem}` : '--'}</strong></div>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
                Ngôn ngữ: <strong style={{ color: 'var(--color-primary)' }}>{s?.language || '--'}</strong> • Thí sinh: <span translate="no">{s?.user || '--'}</span>
              </div>
            </div>
          </div>

          <div className={`verdict-hero-badge ${hero[0]}`} role="status" aria-live="polite">
            <div className="verdict-title">{hero[1]}</div>
            <div style={{ fontSize: '1rem', opacity: 0.9 }}>{hero[2]}</div>
          </div>

          <div className="submission-stats-grid">
            <div className="sub-stat-box"><div className="sub-stat-label">Điểm số</div><div className="sub-stat-val" style={{ color: 'var(--color-success)' }}>{score}</div></div>
            <div className="sub-stat-box"><div className="sub-stat-label">Thời gian chạy</div><div className="sub-stat-val">{s ? formatTime(s.time) : '--'}</div></div>
            <div className="sub-stat-box"><div className="sub-stat-label">Bộ nhớ sử dụng</div><div className="sub-stat-val">{s ? formatMemory(s.memory) : '--'}</div></div>
            <div className="sub-stat-box"><div className="sub-stat-label">Thời điểm nộp</div><div className="sub-stat-val" style={{ fontSize: '0.95rem', fontWeight: 600, paddingTop: '0.35rem' }}>{formatDate(s?.date)}</div></div>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--color-text)', fontWeight: 700, marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <span>Chi tiết các Testcase</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', fontWeight: 'normal' }}>*Dữ liệu ẩn được bảo vệ theo quy chế cuộc thi</span>
            </h3>
            <div className="testcase-grid">
              {!cases.length && (
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', padding: '0.5rem' }}>
                  {!s || judging ? 'Đang cập nhật kết quả từng test...' : 'Không có dữ liệu chi tiết từng test cho bài nộp này.'}
                </div>
              )}
              {cases.map(test => (
                <div key={test.case} className={`tc-card ${test.status === 'AC' ? 'tc-ac' : 'tc-wa'}`} title={test.status}>
                  <div style={{ fontWeight: 700, color: 'var(--color-text)' }}>{`Test #${test.case}`}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{formatTime(test.time)}</span>
                    <span className="tc-status-icon" aria-label={test.status}>{test.status === 'AC' ? '✓' : '✗'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="submission-actions-row">
            <button type="button" className="btn-sub-act btn-sub-act-secondary" aria-expanded={showCode} disabled={!s} onClick={() => setShowCode(!showCode)}>Xem mã nguồn đã nộp</button>
            <a href={contestUrl(contestKey, `/problems/${letterPath}/submit`)} className="btn-sub-act btn-sub-act-primary">Nộp lại bài này</a>
            <a href={contestUrl(contestKey)} className="btn-sub-act btn-sub-act-secondary">Bảng điều khiển cuộc thi</a>
          </div>

          {showCode && s && (
            <div ref={codeBox} style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--contest-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h4 style={{ fontSize: '1rem', color: 'var(--color-text)', fontWeight: 700 }}>Mã nguồn bài nộp</h4>
                <button type="button" className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }} onClick={() => {
                  navigator.clipboard.writeText(s.source || '').then(() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }, reason => console.warn('Copy failed:', reason));
                }}>{copied ? '✓ Đã sao chép!' : 'Sao chép code'}</button>
              </div>
              <pre style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)', borderRadius: 8, padding: '1rem', color: 'var(--color-text)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.875rem', overflowX: 'auto', maxHeight: 400, lineHeight: 1.5, whiteSpace: 'pre' }}>{s.source}</pre>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

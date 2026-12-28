import { useState, type ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Icon } from '@/components/Icon';
import { Markdown } from '@/components/Markdown';
import { Navbar } from '@/components/Navbar';
import { memoryMb, pointsOf, type ApiList, type ApiObject, type Problem, type Submission } from '@/features/problem/model';
import { ResultModal, SourceModal, Verdict, verdictColor } from '@/features/problem/SubmissionModals';
import { useApi } from '@/lib/api';
import { getUsername, loginUrl } from '@/lib/auth';
import { formatDate, formatMemory, formatTime, query } from '@/lib/format';
import { usePageTitle, type PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Chi tiết Bài toán | CodeProOJ',
  aliases: ['problems/problem'],
  css: [
    '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
    '/frontend/css/global/common.css', '/frontend/css/global/icons.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/problems/detail.css', '/frontend/css/pages/problem-detail.css',
    '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

const muted = { color: 'var(--color-text-muted)' };
const mono = { fontFamily: 'monospace' };
type Tab = 'statement' | 'editorial' | 'mine' | 'all' | 'stats';
type Open = { kind: 'source' | 'result'; id: number } | null;

function difficultyOf(points: number): [string, string] {
  if (points <= 50) return ['Dễ', 'easy'];
  if (points <= 100) return ['Trung bình', 'medium'];
  if (points <= 200) return ['Khó', 'hard'];
  return ['Expert', 'expert'];
}

function Badge({ mine, best = false }: { mine: Submission[]; best?: boolean }) {
  if (mine.some(item => item.result === 'AC')) return <span className="ac-badge solved-yes"><Icon name="check" size={13} /> {best ? 'Accepted' : 'Đã giải (AC)'}</span>;
  if (mine.length) return <span className="ac-badge solved-no" style={{ color: 'var(--color-danger)' }}><Icon name="cross" size={13} /> {best ? 'Chưa đạt điểm tối đa' : 'Chưa AC'}</span>;
  return <span className="ac-badge solved-no">Chưa nộp</span>;
}

function SubmissionTable({ rows, showUser = false, empty, onOpen }: { rows: Submission[]; showUser?: boolean; empty: ReactNode; onOpen: (open: Open) => void }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="sub-table">
        <thead>
          <tr>
            <th style={{ width: 70 }}>Mã #</th>{showUser && <th>Thí sinh</th>}<th>Phán quyết</th><th>Điểm</th><th>Thời gian</th>
            <th>Bộ nhớ</th><th>Ngôn ngữ</th><th>Nộp lúc</th><th style={{ textAlign: 'center', width: 180 }}>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {!rows.length && <tr><td colSpan={showUser ? 9 : 8} style={{ ...muted, textAlign: 'center', padding: '3rem' }}>{empty}</td></tr>}
          {rows.map(item => (
            <tr key={item.id}>
              <td><a href={`/submissions/${item.id}`} style={{ ...mono, color: 'var(--color-primary)', fontWeight: 700 }}>#{item.id}</a></td>
              {showUser && <td><a href={`/profile/${encodeURIComponent(item.user)}`} translate="no" style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>{item.user}</a></td>}
              <td><Verdict result={item.result} /></td>
              <td style={{ fontWeight: 700, color: verdictColor(item.result) }}>{item.points ?? '—'}</td>
              <td style={{ ...mono, ...muted }}>{formatTime(item.time)}</td>
              <td style={{ ...mono, ...muted }}>{formatMemory(item.memory)}</td>
              <td><span style={{ ...mono, fontSize: '.78rem' }}>{item.language}</span></td>
              <td style={{ color: 'var(--color-text-dim)', fontSize: '.78rem' }}>{formatDate(item.date)}</td>
              <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                <button type="button" className="btn-sub-act btn-sub-code" title="Xem mã nguồn đã nộp" onClick={() => onOpen({ kind: 'source', id: item.id })}><Icon name="code" /> Mã nguồn</button>{' '}
                <button type="button" className="btn-sub-act btn-sub-res" title="Xem chi tiết kết quả từng test" onClick={() => onOpen({ kind: 'result', id: item.id })}><Icon name="chart" /> Kết quả</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const countBy = (rows: Submission[], key: (row: Submission) => string) => {
  const counts = new Map<string, number>();
  rows.forEach(row => counts.set(key(row), (counts.get(key(row)) || 0) + 1));
  return [...counts];
};

function Stats({ rows }: { rows: Submission[] }) {
  const accepted = rows.filter(row => row.result === 'AC');
  const percent = (count: number) => rows.length ? Math.round(count / rows.length * 100) : 0;
  const cards: [ReactNode, string, string][] = [
    [rows.length, 'Tổng lượt nộp', 'var(--color-primary)'], [accepted.length, 'Accepted (AC)', 'var(--color-success)'],
    [`${percent(accepted.length)}%`, 'Tỷ lệ AC', 'var(--color-warning)'], [new Set(accepted.map(row => row.user)).size, 'Người đã giải', 'var(--color-accent)'],
  ];
  const heading = { fontSize: '1rem', color: 'var(--color-text)', marginBottom: '.8rem' };
  return (
    <div style={{ padding: '1.75rem 2rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {cards.map(([value, label, color]) => (
          <div key={label} style={{ border: '1px solid var(--color-border)', borderRadius: 10, padding: '1rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color }}>{value}</div>
            <div style={{ ...muted, fontSize: '.78rem', marginTop: '.25rem' }}>{label}</div>
          </div>
        ))}
      </div>
      <h3 style={heading}>Phân bố theo ngôn ngữ</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '.6rem', marginBottom: '1.5rem' }}>
        {countBy(rows, row => row.language || 'CPP17').map(([language, count]) => (
          <div key={language}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.82rem', marginBottom: 3 }}>
              <span style={mono}>{language}</span><span style={muted}>{`${count} (${percent(count)}%)`}</span>
            </div>
            <div style={{ background: 'var(--color-border)', height: 6, borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ background: 'var(--color-primary)', width: `${percent(count)}%`, height: '100%' }} />
            </div>
          </div>
        ))}
      </div>
      <h3 style={heading}>Phân bố theo phán quyết</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem' }}>
        {countBy(rows, row => row.result || 'Pending').map(([result, count]) => (
          <div key={result} style={{ border: '1px solid var(--color-border)', padding: '.4rem .8rem', borderRadius: 6, display: 'flex', alignItems: 'center', gap: '.5rem' }}>
            <Verdict result={result} /><strong style={{ fontSize: '.85rem' }}>{count}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function Spec({ label, value, color }: { label: string; value: string; color: string }) {
  return <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={muted}>{label}</span><strong style={{ color }}>{value}</strong></div>;
}

export default function ProblemDetail() {
  const [code] = useState(() => query('code') || query('problem') || 'SUMA');
  const [username] = useState(getUsername);
  const [tab, setTab] = useState<Tab>('statement');
  const [open, setOpen] = useState<Open>(null);
  const detail = useApi<ApiObject<Problem>>(`/api/v2/problem/${encodeURIComponent(code)}`);
  const problem = detail.data?.data.object;
  const list = useApi<ApiList<Submission>>(problem ? `/api/v2/submissions?problem=${encodeURIComponent(code)}` : null);
  usePageTitle(problem ? `${problem.code} - ${problem.name} | CodeProOJ` : meta.title);

  const submissions = list.data?.data.objects || [];
  const mine = username ? submissions.filter(item => item.user === username) : [];
  const points = problem ? pointsOf(problem) : 100;
  const [difficulty, difficultyClass] = difficultyOf(points);
  const time = `${problem?.time_limit || 1}s`;
  const memory = `${memoryMb(problem)} MB`;
  const submitUrl = `/submit?code=${encodeURIComponent(code)}`;
  const loading = list.error ? list.error.message : 'Đang tải danh sách bài nộp...';
  const tabs: [Tab, string, string, number?][] = [
    ['statement', 'document', 'Đề bài'], ['editorial', 'sparkles', 'Lời giải & Hướng dẫn'],
    ['mine', 'user', 'Bài nộp của tôi', mine.length], ['all', 'users', 'Tất cả bài nộp', submissions.length], ['stats', 'chart', 'Thống kê'],
  ];

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '1.25rem', paddingBottom: '3.5rem' }}>
        <div className="breadcrumb">
          <a href="/problems" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><Icon name="book" /> Kho bài tập</a>
          <span className="sep">›</span><span translate="no" style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{problem?.code || code}</span>
          <span className="sep">›</span><span style={muted}>{problem?.name || (detail.error ? '—' : 'Đang tải thông tin...')}</span>
        </div>
        <div className="prob-layout">
          <div>
            <div className="prob-header">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <div className="prob-code">
                    <span translate="no">{problem?.code || code}</span>{' '}
                    <button type="button" className="copy-icon" title="Sao chép mã bài" aria-label="Sao chép mã bài" style={{ background: 'none', border: 0, color: 'inherit', cursor: 'pointer' }} onClick={() => void navigator.clipboard.writeText(code)}><Icon name="document" /></button>
                  </div>
                  <h1 className="prob-title">{problem?.name || (detail.error ? 'Không tải được đề bài' : 'Đang tải đề bài...')}</h1>
                  <div className="meta-pills">
                    <span>{`Giới hạn: ${time}, ${memory}`}</span>
                    <Badge mine={mine} />
                  </div>
                </div>
                <a href={submitUrl} className="btn-main-submit" style={{ padding: '.7rem 1.4rem', fontSize: '.95rem' }}><Icon name="send" /> Nộp bài</a>
              </div>
            </div>
            <div className="prob-tabs" role="tablist">
              {tabs.map(([key, icon, label, count]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key} className={`prob-tab${tab === key ? ' active' : ''}`} onClick={() => setTab(key)}>
                  <Icon name={icon} /> {label} {count !== undefined && <span className="tab-badge">{count}</span>}
                </button>
              ))}
            </div>
            <div className="prob-tab-panel active" role="tabpanel">
              {/* Kept mounted: typesetting the formulas again on every tab switch is slow. */}
              <div hidden={tab !== 'statement'}>
                {problem?.description?.trim() ? <Markdown className="statement-content" source={problem.description} copyButtons /> : (
                  <div className="statement-content" role="status" style={{ ...muted, textAlign: 'center', padding: '4rem 1rem' }}>
                    {detail.error ? `⚠ Lỗi tải bài toán: ${detail.error.message}` : problem ? 'Bài toán chưa có mô tả chi tiết.' : 'Đang tải đề bài...'}
                  </div>
                )}
              </div>
              {tab === 'editorial' && (
                <div className="statement-content" style={{ ...muted, textAlign: 'center', padding: '4rem 1rem' }}>
                  <div style={{ marginBottom: '1rem', color: 'var(--color-warning)' }}><Icon name="lock" size={48} /></div>
                  <h3 style={{ fontSize: '1.2rem', color: 'var(--color-text)', marginBottom: '.5rem' }}>Hướng dẫn giải</h3>
                  <p style={{ maxWidth: 500, margin: '0 auto', lineHeight: 1.6 }}>Lời giải chi tiết và mã nguồn mẫu sẽ được công bố sau khi bạn giải thành công bài toán này hoặc khi ban tổ chức kết thúc kỳ thi.</p>
                </div>
              )}
              {tab === 'mine' && <SubmissionTable rows={mine} onOpen={setOpen} empty={!username
                ? <>Vui lòng <a href={loginUrl()} style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>đăng nhập</a> để xem lịch sử nộp bài của bạn.</>
                : list.data ? 'Bạn chưa có bài nộp nào cho bài toán này.' : loading} />}
              {tab === 'all' && <SubmissionTable rows={submissions} showUser onOpen={setOpen} empty={list.data ? 'Chưa có bài nộp nào trong hệ thống.' : loading} />}
              {tab === 'stats' && <Stats rows={submissions} />}
            </div>
          </div>
          <aside>
            <div className="sidebar-card">
              <div className="sb-section">
                <div className="sb-title"><span><Icon name="bolt" /> Thông số kỹ thuật</span></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '.55rem', fontSize: '.84rem' }}>
                  <Spec label="Thời gian chạy:" value={time} color="var(--color-text)" />
                  <Spec label="Bộ nhớ tối đa:" value={memory} color="var(--color-text)" />
                  <Spec label="Kiểu vào/ra:" value="Standard I/O" color="var(--color-text)" />
                  <Spec label="Dung lượng code:" value="< 64 KB" color="var(--color-text)" />
                  <Spec label="Thang điểm:" value={`${points} điểm`} color="var(--color-text)" />
                  <Spec label="Độ khó:" value={difficulty} color="var(--color-text)" />
                </div>
              </div>
              <div className="sb-section">
                <div className="sb-title"><span><Icon name="document" /> Bài nộp của bạn</span></div>
                <div className="sb-subs-box">
                  <div className="sb-subs-row"><span style={muted}>Kết quả cao nhất:</span><Badge mine={mine} best /></div>
                  <button type="button" className="btn-view-history" onClick={() => setTab('mine')}><Icon name="clock" size={14} /><span>Xem lịch sử bài nộp của bạn</span><span className="btn-arrow">→</span></button>
                </div>
              </div>
              <div className="sb-section">
                <div className="sb-title"><span><Icon name="user" /> CHỦ ĐỀ &amp; TÁC GIẢ</span></div>
                <div style={{ ...muted, fontSize: '.82rem', lineHeight: 1.5 }}>
                  <div>Chủ đề: <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>{problem?.types?.map(type => type.name).join(', ') || 'Thuật toán'}</span></div>
                  <div style={{ marginTop: '.3rem' }}>Tác giả: <strong translate="no" style={{ color: 'var(--color-text)' }}>{problem?.authors?.join(', ') || 'Admin / CodeProOJ Team'}</strong></div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
      {open?.kind === 'source' && <SourceModal id={open.id} onClose={() => setOpen(null)} />}
      {open?.kind === 'result' && <ResultModal id={open.id} onClose={() => setOpen(null)} />}
      <Footer />
    </>
  );
}

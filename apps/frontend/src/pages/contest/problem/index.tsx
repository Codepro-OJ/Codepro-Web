import { useState } from 'react';
import { Markdown } from '@/components/Markdown';
import { Navbar } from '@/components/Navbar';
import { useNow } from '@/features/contest/actions';
import { contestApi, contestCss, contestUrl, formatCountdown, type ProblemDetail, type ProblemStatus, type V1 } from '@/features/contest/model';
import { memoryMb } from '@/features/problem/model';
import { useApi } from '@/lib/api';
import { query } from '@/lib/format';
import { usePageTitle, type PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Đề Bài Thi | CodeProOJ Contest', css: contestCss() };

const MARKS: Record<ProblemStatus, [string, string, string]> = {
  solved: ['✓', 'var(--color-success)', '✓ Đã giải'],
  attempted: ['●', 'var(--color-warning)', '● Đã thử'],
  not_attempted: ['○', 'var(--color-text-muted)', '○ Chưa giải'],
};
const sideLink = { display: 'block', color: 'var(--color-text-muted)', fontSize: '0.85rem', textDecoration: 'none', padding: '0.4rem 0.5rem', borderRadius: 4 };

function Countdown({ end }: { end: string }) {
  const now = useNow();
  return <div role="timer" aria-label="Thời gian còn lại" style={{ fontFamily: 'monospace', fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-primary)' }}>{formatCountdown(Date.parse(end) - now)}</div>;
}

export default function ContestProblem() {
  const [contestKey] = useState(() => query('contest'));
  const [problemId] = useState(() => query('problem') || 'A');
  const { data, error } = useApi<V1<ProblemDetail>>(contestApi(contestKey, `/problems/${encodeURIComponent(problemId)}`), ['problems']);
  const d = data?.data;
  const p = d?.problem;
  usePageTitle(p ? `${p.letter}. ${p.name} | CodeProOJ Contest` : meta.title);
  const submitUrl = contestUrl(contestKey, `/problems/${encodeURIComponent(problemId)}/submit`);
  const [, statusColor, statusText] = MARKS[p?.user_status || 'not_attempted'];

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '1.25rem', paddingBottom: '4rem' }}>
        <div className="contest-hero-card" style={{ padding: '1rem 1.75rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <a href={contestUrl(contestKey)} style={{ color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                ← <span translate="no">{d?.contest.name || contestKey}</span>
              </a>
              <span style={{ color: 'var(--color-text-dim)' }}>|</span>
              <span className="badge" style={{ background: 'var(--color-card)', color: 'var(--color-primary)' }} translate="no">{p ? `Bài ${p.letter} (${p.code})` : `Bài ${problemId}`}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
              {d ? <Countdown end={d.contest.end_time} /> : <div style={{ fontFamily: 'monospace', fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-primary)' }}>--:--:--</div>}
              <a href={contestUrl(contestKey, '/ranking')} className="btn btn-secondary" style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}>Bảng xếp hạng</a>
              <a href={submitUrl} className="btn-contest-submit-cta" style={{ fontSize: '0.85rem', padding: '0.45rem 1.25rem' }}>Nộp bài</a>
            </div>
          </div>
        </div>

        <div className="problem-layout-split">
          <aside className="problem-sidebar-card">
            <div className="problem-sidebar-title">
              <span>Danh sách bài</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>{d ? `${d.sidebar.length} BÀI` : ''}</span>
            </div>
            <nav className="problem-nav-list" aria-label="Danh sách bài">
              {!d && <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>{error ? '—' : 'Đang tải...'}</div>}
              {d?.sidebar.map(item => {
                const [mark, color] = MARKS[item.status];
                const active = item.code.toUpperCase() === p?.code.toUpperCase();
                return (
                  <a key={item.code} href={contestUrl(contestKey, `/problems/${encodeURIComponent(item.letter)}`)} className={`problem-nav-link${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <span style={{ color, fontWeight: 800 }} aria-hidden="true">{mark}</span>
                      <span className="prob-letter-badge" style={{ width: 24, height: 24, fontSize: '0.8rem' }} translate="no">{item.letter}</span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }} translate="no">{item.name}</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{`${item.points}p`}</span>
                  </a>
                );
              })}
            </nav>
            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--contest-border)' }}>
              <a href={contestUrl(contestKey, '/submissions')} style={sideLink}>Lịch sử nộp bài của tôi</a>
              <a href={contestUrl(contestKey, '/clarifications')} style={sideLink}>Đặt câu hỏi cho bài này</a>
            </div>
          </aside>

          <section className="problem-content-card">
            <div className="problem-header-bar">
              <div>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-text)', letterSpacing: '-0.02em' }} translate={p ? 'no' : undefined}>
                  {p ? `${p.letter}. ${p.name.toUpperCase()}` : error ? 'Không mở được đề bài' : 'Đang tải đề bài...'}
                </h1>
                {p && (
                  <div className="problem-limits-row">
                    <span>Điểm: <strong>{p.points}</strong></span><span>•</span>
                    <span>Thời gian: <strong>{`${p.time_limit}s`}</strong></span><span>•</span>
                    <span>Bộ nhớ: <strong>{`${memoryMb(p)}MB`}</strong></span><span>•</span>
                    <span>Trạng thái: <strong style={{ color: statusColor }}>{statusText}</strong></span>
                  </div>
                )}
              </div>
              <div><a href={submitUrl} className="btn-contest-submit-cta">[ SUBMIT ] Nộp bài</a></div>
            </div>

            {error ? <div role="alert" className="statement-body" style={{ color: 'var(--color-danger)' }}>{error.message}</div>
              : p ? (p.description ? <Markdown source={p.description} className="statement-body" /> : <article className="statement-body">Chưa có nội dung đề bài.</article>)
              : <article className="statement-body" role="status">Đang tải đề bài...</article>}

            <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid var(--contest-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Đã sẵn sàng lời giải? Bấm nút nộp bài để biên dịch và chấm điểm tự động.</div>
              <a href={submitUrl} className="btn-contest-submit-cta" style={{ padding: '0.85rem 2rem' }}>Tiến hành nộp bài</a>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

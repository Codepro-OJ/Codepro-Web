import type { ReactNode } from 'react';
import { useApi, type ApiError } from '@/lib/api';
import { contestApi, contestUrl, type ContestProblemRow, type Dashboard, type ContestSubmissionRow, type ProblemStatus, type Ranking, type V1 } from './model';
import { getTier } from '@/lib/rating';

const muted = { color: 'var(--color-text-muted)' };
export const errorStyle = { textAlign: 'center' as const, color: 'var(--color-danger)', padding: '2rem' };
export const emptyStyle = { textAlign: 'center' as const, ...muted, padding: '2rem' };

export function StatusPill({ status }: { status: ProblemStatus }) {
  if (status === 'solved') return <span className="prob-status-pill prob-status-solved">✓ Đã giải</span>;
  if (status === 'attempted') return <span className="prob-status-pill prob-status-attempted">● Đã thử</span>;
  return <span className="prob-status-pill prob-status-unattempted">○ Chưa giải</span>;
}

/** One full-width row for loading, empty and error states. */
function StateRow({ span, error, loading, empty }: { span: number; error: ApiError | null; loading: boolean; empty: string }) {
  if (error) return <tr><td colSpan={span} role="alert" style={errorStyle}>{error.message}</td></tr>;
  return <tr><td colSpan={span} role={loading ? 'status' : undefined} style={{ ...emptyStyle, padding: '2.5rem' }}>{loading ? 'Đang tải...' : empty}</td></tr>;
}

export function ProblemsTable({ contestKey, problems, error, loading }: { contestKey: string; problems: ContestProblemRow[]; error: ApiError | null; loading: boolean }) {
  return (
    <table className="contest-problem-table">
      <thead>
        <tr>
          <th style={{ width: 70, textAlign: 'center' }}>Mã</th>
          <th>Tên bài tập</th>
          <th style={{ width: 120, textAlign: 'center' }}>Điểm số</th>
          <th style={{ width: 140, textAlign: 'center' }}>Đã giải</th>
          <th style={{ width: 150, textAlign: 'center' }}>Trạng thái</th>
          <th style={{ width: 130, minWidth: 110, textAlign: 'right', whiteSpace: 'nowrap' }}>Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {!problems.length && <StateRow span={6} error={error} loading={loading} empty="Chưa có bài tập nào (đề bài chỉ hiện khi kỳ thi bắt đầu)." />}
        {problems.map(problem => {
          const url = contestUrl(contestKey, `/problems/${encodeURIComponent(problem.letter)}`);
          return (
            <tr key={problem.letter}>
              <td style={{ textAlign: 'center' }}><span className="prob-letter-badge" translate="no">{problem.letter}</span></td>
              <td>
                <a href={url} className="prob-link-title" style={{ fontSize: '1.05rem' }} translate="no">{problem.name}</a>
                <div style={{ fontSize: '0.8rem', ...muted, fontFamily: 'monospace' }} translate="no">CODE: {problem.code}</div>
              </td>
              <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--color-text)' }}>{problem.points}</td>
              <td style={{ textAlign: 'center', ...muted, fontSize: '0.875rem' }}>{`${problem.solved_count} / ${problem.submission_count}`}</td>
              <td style={{ textAlign: 'center' }}><StatusPill status={problem.status} /></td>
              <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                <a href={`${url}/submit`} className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.85rem', whiteSpace: 'nowrap', display: 'inline-flex' }}>Nộp bài</a>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** ICPC-style scoreboard from /ranking. While the scoreboard is frozen the server only counts submissions before the freeze. */
export function RankingTable({ contestKey, ranking, full = false }: { contestKey: string; ranking: Ranking; full?: boolean }) {
  const problems = ranking.contest.problems || [];
  if (!ranking.scoreboard.length) return <div style={emptyStyle}>Chưa có thí sinh nào trên bảng điểm.</div>;
  return (
    <table className="contest-problem-table">
      <thead>
        <tr>
          <th style={{ width: full ? 70 : 60, textAlign: 'center' }}>Hạng</th>
          <th>Thí sinh</th>
          <th style={{ width: 70, textAlign: 'center' }}>AC</th>
          <th style={{ width: 90, textAlign: 'center' }}>{full ? 'Tổng điểm' : 'Tổng'}</th>
          <th style={{ width: 80, textAlign: 'center' }}>Phạt</th>
          {problems.map(problem => (
            <th key={problem.letter} style={{ textAlign: 'center', width: 90 }}>
              {full
                ? <a href={contestUrl(contestKey, `/problems/${encodeURIComponent(problem.letter)}`)} style={{ color: 'var(--color-text)', textDecoration: 'none' }} translate="no">{problem.letter}</a>
                : <span translate="no">{problem.letter}</span>}
              <br /><span style={{ fontSize: '0.7rem', ...muted }}>{`${problem.points}p`}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ranking.scoreboard.map(row => (
          <tr key={row.user}>
            <td style={{ textAlign: 'center', fontWeight: 800, color: row.rank <= 3 ? 'var(--color-warning)' : 'var(--color-text)', fontSize: full ? '1.15rem' : '1.1rem' }}>
              {full && row.rank <= 3 ? `${['🥇', '🥈', '🥉'][row.rank - 1]} ${row.rank}` : row.rank}
            </td>
            <td>
              <div style={{ fontWeight: 700, color: getTier(row.rating).color, fontSize: full ? '1rem' : undefined }} translate="no">{row.user}</div>
              <div style={{ fontSize: '0.75rem', ...muted }}>{getTier(row.rating).name}</div>
            </td>
            <td style={{ textAlign: 'center', fontWeight: 800, color: 'var(--color-success)', fontSize: '1.1rem' }}>{row.solved}</td>
            <td style={{ textAlign: 'center', fontWeight: 800, color: 'var(--color-text)', fontSize: '1.1rem' }}>{row.total_score}</td>
            <td style={{ textAlign: 'center', ...muted }}>{row.penalty}</td>
            {problems.map(problem => {
              const cell = row.problems[problem.letter];
              if (cell?.status === 'AC') {
                return <td key={problem.letter} style={{ textAlign: 'center', background: 'rgba(16, 185, 129, 0.08)', color: 'var(--color-success)', fontWeight: 700 }}>{`+${cell.tries}`}<br /><span style={{ fontSize: '0.75rem', ...muted }}>{`${cell.time}'`}</span></td>;
              }
              if (cell?.status === 'WA') return <td key={problem.letter} style={{ textAlign: 'center', background: 'rgba(239, 68, 68, 0.08)', color: 'var(--color-danger)', fontWeight: 700 }}>{`-${cell.tries}`}</td>;
              return <td key={problem.letter} style={{ textAlign: 'center', color: 'var(--color-text-dim)' }}>—</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const resultClass = (result: string) => result === 'AC' ? 'prob-status-solved' : result === 'WA' ? 'prob-status-attempted' : 'prob-status-unattempted';

/** `withName` adds the problem-name column of the standalone submissions page. */
export function SubmissionsTable({ contestKey, rows, error, loading, withName = false }: {
  contestKey: string; rows: ContestSubmissionRow[]; error: ApiError | null; loading: boolean; withName?: boolean;
}) {
  const span = withName ? 9 : 8;
  return (
    <table className="contest-problem-table">
      <thead>
        <tr>
          <th style={{ width: 100 }}>ID</th>
          <th>Thí sinh</th>
          <th style={{ width: 80, textAlign: 'center' }}>{withName ? 'Task' : 'Bài'}</th>
          {withName && <th>Tên bài</th>}
          <th>Ngôn ngữ</th>
          <th style={{ width: 120, textAlign: 'center' }}>Kết quả</th>
          <th style={{ width: 100, textAlign: 'center' }}>Điểm</th>
          <th style={{ width: 100, textAlign: 'center' }}>Thời gian</th>
          <th style={{ width: 160, textAlign: 'right' }}>Thời điểm</th>
        </tr>
      </thead>
      <tbody>
        {!rows.length && <StateRow span={span} error={error} loading={loading} empty="Chưa có bài nộp nào trong cuộc thi này." />}
        {rows.map(row => (
          <tr key={row.id}>
            <td><a href={contestUrl(contestKey, `/submissions/${row.id}`)} style={{ color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none' }}>#{row.id}</a></td>
            <td style={{ fontWeight: 600, color: 'var(--color-text)' }} translate="no">{row.user}</td>
            <td style={{ textAlign: 'center' }}><span className="prob-letter-badge" style={{ width: 26, height: 26, fontSize: '0.85rem' }} translate="no">{row.problem_letter}</span></td>
            {withName && <td style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }} translate="no">{row.problem_name}</td>}
            <td style={{ fontSize: '0.85rem', ...muted }}>{row.language}</td>
            <td style={{ textAlign: 'center' }}><span className={`prob-status-pill ${resultClass(row.result)}`}>{row.result === 'AC' ? '✓ ACCEPTED' : row.result || 'JUDGING'}</span></td>
            <td style={{ textAlign: 'center', fontWeight: 700, color: row.score > 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>{row.score}</td>
            <td style={{ textAlign: 'center', fontSize: '0.85rem', ...muted }}>{`${row.time_ms} ms`}</td>
            <td style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>{row.date}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export interface Announcement { id: number; title: string; content: string; is_pinned: boolean; created_at: string }

/**
 * Real announcements live in contest_admin, readable only by contest staff.
 * The contestant endpoint /api/v1/contests/<key>/announcements returns two hard-coded notices, so it is not used.
 */
export function Announcements({ contestKey }: { contestKey: string }) {
  const { data, error, loading } = useApi<V1<Announcement[]>>(`/api/v1/contest-admin/contests/${encodeURIComponent(contestKey)}/announcements`);
  const notices = data?.data || [];
  let state: ReactNode = null;
  if (loading) state = <div role="status" style={emptyStyle}>Đang tải thông báo...</div>;
  else if (error) state = <div style={emptyStyle}>{error.status === 403 ? 'Thông báo của ban tổ chức hiện chưa được công bố cho thí sinh trên trang này.' : error.message}</div>;
  else if (!notices.length) state = <div style={emptyStyle}>Chưa có thông báo nào.</div>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {state}
      {notices.map(notice => (
        <div key={notice.id} style={{ background: 'var(--color-bg-secondary)', border: `1px solid ${notice.is_pinned ? '#dc2626' : 'var(--color-border)'}`, borderRadius: 8, padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', gap: '1rem' }}>
            <strong style={{ color: notice.is_pinned ? 'var(--color-danger)' : 'var(--color-info)', fontSize: '1.05rem' }} translate="no">{notice.title}</strong>
            <span style={{ fontSize: '0.8rem', ...muted }}>{notice.created_at}</span>
          </div>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }} translate="no">{notice.content}</p>
        </div>
      ))}
    </div>
  );
}

export const useDashboard = (contestKey: string) => useApi<V1<Dashboard>>(contestApi(contestKey, '/dashboard'), ['contests', 'submissions']);

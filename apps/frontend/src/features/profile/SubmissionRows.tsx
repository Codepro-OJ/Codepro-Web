import { formatMemory, formatTime } from '@/lib/format';
import { verdictClass, type ProfileSubmission } from './model';

const mono = { fontFamily: 'monospace', color: 'var(--color-text-secondary)' } as const;

/** Table body rows; `full` adds the score and memory columns of the submissions tab. */
export function SubmissionRows({ rows, empty, full = false }: { rows: ProfileSubmission[]; empty: string; full?: boolean }) {
  if (!rows.length) {
    return <tr><td colSpan={full ? 8 : 6} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem' }}>{empty}</td></tr>;
  }
  return (
    <>
      {rows.map(row => {
        const verdict = row.result || 'WA';
        return (
          <tr key={row.id}>
            <td><a href={`/submissions/${row.id}`} style={{ color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none' }}>{`#${row.id}`}</a></td>
            <td>
              <a href={`/problems/${encodeURIComponent(row.problem_code)}`} style={{ color: 'var(--color-text)', fontWeight: 600, textDecoration: 'none' }}>
                <span style={{ fontFamily: 'monospace', color: 'var(--color-primary)' }} translate="no">{row.problem_code}</span> - <span translate="no">{row.problem_name || row.problem_code}</span>
              </a>
            </td>
            <td style={{ color: 'var(--color-text-muted)', fontFamily: 'monospace' }} translate="no">{row.language}</td>
            <td><span className={`verdict-pill ${verdictClass(verdict)}`}>{verdict}</span></td>
            {full && <td style={{ fontWeight: 700, color: 'var(--color-success)' }}>{row.score ?? 0}</td>}
            <td style={mono}>{formatTime(row.time_ms)}</td>
            {full && <td style={mono}>{formatMemory(row.memory_kb)}</td>}
            <td style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>{row.date || '—'}</td>
          </tr>
        );
      })}
    </>
  );
}

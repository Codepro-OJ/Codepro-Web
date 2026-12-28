import { Icon } from '@/components/Icon';
import { useApi } from '@/lib/api';
import { contestPath } from './model';

interface Cell { solved?: boolean; tries?: number; points?: number; time?: number }
interface Board {
  frozen: boolean;
  problem_columns: { prefix: string; code: string; points: number }[];
  standings: { rank: number | null; user: string; score: number | null; penalty: number | null; problems: Record<string, Cell> }[];
}

const cellText = (cell?: Cell) => cell?.solved ? `+${cell.tries || 1}` : cell?.tries ? `-${cell.tries}` : '—';

/** CSV with a quoted field per cell; Excel reads it as UTF-8 thanks to the BOM. */
export function scoreboardCsv(board: Board): string {
  const quote = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const rows = [
    ['Hạng', 'Thí sinh', 'Điểm', 'Penalty', ...board.problem_columns.map(column => column.prefix || column.code)],
    ...board.standings.map((row, index) => [row.rank ?? index + 1, row.user, row.score, row.penalty, ...board.problem_columns.map(column => cellText(row.problems[column.code]))]),
  ];
  return `\uFEFF${rows.map(row => row.map(quote).join(',')).join('\r\n')}`;
}

/** Live standings of the contest for staff (the API shows full scores to staff even while frozen). */
export function Scoreboard({ contest, active }: { contest: string; active: boolean }) {
  const board = useApi<{ data: Board }>(active ? `/api/v2/contest/${contestPath(contest)}/scoreboard` : null, ['contests', 'submissions']);
  const data = board.data?.data;
  const columns = data?.problem_columns || [];

  const exportCsv = () => {
    if (!data) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([scoreboardCsv(data)], { type: 'text/csv;charset=utf-8' }));
    link.download = `scoreboard-${contest.replace(/[^a-zA-Z0-9_-]/g, '_')}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  };

  const span = 4 + columns.length;
  return (
    <div className="panel-box">
      <div className="panel-hdr">
        <h3><Icon name="trophy" /> Bảng Điểm Trực Tiếp (Admin Live Master Standings)</h3>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" className="btn-act" onClick={() => void board.reload()} disabled={board.loading}>Làm mới</button>
          <button type="button" className="btn-act" onClick={exportCsv} disabled={!data?.standings.length}><Icon name="inbox" /> Xuất CSV</button>
        </div>
      </div>
      <div className="panel-bdy" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="admin-tbl">
          <thead>
            <tr>
              <th style={{ width: 60 }}>Hạng</th><th>Thí sinh</th><th style={{ width: 80 }}>Điểm</th><th style={{ width: 90 }}>Penalty</th>
              {columns.map(column => <th key={column.code} style={{ textAlign: 'center' }} title={column.code} translate="no">{column.prefix || column.code}</th>)}
            </tr>
          </thead>
          <tbody>
            {board.error ? <tr><td colSpan={span} style={{ textAlign: 'center', color: 'var(--color-danger)', padding: '2rem' }}>{`Không thể tải bảng điểm: ${board.error.message}`}</td></tr>
              : !data ? <tr><td colSpan={span} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem' }}>Đang tải bảng điểm...</td></tr>
                : !data.standings.length ? <tr><td colSpan={span} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem' }}>Chưa có thí sinh nào trong kỳ thi.</td></tr>
                  : data.standings.map((row, index) => (
                    <tr key={row.user}>
                      <td style={{ fontWeight: 700 }}>{`#${row.rank ?? index + 1}`}</td>
                      <td><strong translate="no">{row.user}</strong></td>
                      <td><strong style={{ color: 'var(--color-success)' }}>{row.score ?? '—'}</strong></td>
                      <td>{row.penalty ?? '—'}</td>
                      {columns.map(column => {
                        const cell = row.problems[column.code];
                        const style = cell?.solved ? { background: 'rgba(16,185,129,0.1)', color: 'var(--color-success)', fontWeight: 700 }
                          : cell?.tries ? { background: 'rgba(239,68,68,0.1)', color: 'var(--color-danger)' } : { color: 'var(--color-text-dim)' };
                        return <td key={column.code} style={{ textAlign: 'center', ...style }}>{cellText(cell)}</td>;
                      })}
                    </tr>
                  ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

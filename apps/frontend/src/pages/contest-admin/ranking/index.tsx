import { ContestAdminLayout } from '@/features/contest-admin/ContestAdminLayout';
import { CA_CSS, caApi, notifyContestChanged, useAction, type Envelope } from '@/features/contest-admin/model';
import { MessageRow } from '@/features/contest-admin/ui';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bảng Điểm & Freeze | Contest Admin', css: CA_CSS };

interface Ranking {
  is_frozen: boolean;
  problem_columns: { prefix: string; code: string; points: number }[];
  standings: {
    rank: number; user: string; score: number; penalty: number; is_disqualified: boolean;
    problems: Record<string, { points?: number; tries?: number }> | null;
  }[];
}

function RankingContent({ contestKey }: { contestKey: string }) {
  const ranking = useApi<Envelope<Ranking>>(caApi(contestKey, '/ranking'));
  const { busy, run } = useAction();
  const data = ranking.data?.data;
  const frozen = Boolean(data?.is_frozen);
  const columns = data?.problem_columns || [];

  async function toggleFreeze() {
    if (!confirm(t(`Xác nhận ${frozen ? 'mở khóa bảng điểm công khai' : 'đóng băng bảng điểm kỳ thi'}?`))) return;
    await run('freeze', () => api(caApi(contestKey, '/freeze'), { method: 'POST', body: { action: frozen ? 'unfreeze' : 'freeze' } }));
    void ranking.reload();
    notifyContestChanged();
  }

  return (
    <div className="ca-panel">
      <div className="ca-panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
          <h3 className="ca-panel-title">Bảng Điểm Trực Tiếp (Live Scoreboard)</h3>
          {data && (frozen ? <span className="ca-badge ca-badge-frozen">Scoreboard frozen</span> : <span className="ca-badge ca-badge-running">● LIVE scoreboard</span>)}
        </div>
        <div style={{ display: 'flex', gap: '.5rem' }}>
          <button type="button" onClick={toggleFreeze} disabled={!data || busy !== null} className={`ca-btn ${frozen ? 'ca-btn-success' : 'ca-btn-freeze'}`}>
            {frozen ? 'Mở khóa bảng điểm (Unfreeze)' : 'Đóng băng bảng điểm (Freeze)'}
          </button>
          <a href={caApi(contestKey, '/ranking?export=csv')} target="_blank" rel="noopener" className="ca-btn ca-btn-secondary">Xuất kết quả (CSV)</a>
        </div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="ca-table">
          <thead>
            <tr>
              <th style={{ width: 65, textAlign: 'center' }}>Hạng</th>
              <th style={{ minWidth: 180 }}>Thí Sinh</th>
              <th style={{ textAlign: 'center', width: 95 }}>Tổng Điểm</th>
              <th style={{ textAlign: 'center', width: 95 }}>Phạt</th>
              {columns.map(column => (
                <th key={column.prefix} style={{ textAlign: 'center', minWidth: 70 }} title={column.code}>
                  <span style={{ fontSize: '.9rem', color: 'var(--color-primary)' }}>{column.prefix}</span>
                  <div style={{ fontSize: '.65rem', color: 'var(--color-text-dim)', fontWeight: 'normal' }}>{`${column.points}đ`}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!data ? <MessageRow cols={4} error={ranking.error}>Đang tải bảng điểm...</MessageRow>
              : !data.standings.length ? <MessageRow cols={4 + columns.length}>Chưa có dữ liệu bảng điểm.</MessageRow>
                : data.standings.map(row => (
                  <tr key={row.user}>
                    <td style={{ textAlign: 'center', fontWeight: 800, color: 'var(--color-primary)' }}>#{row.rank}</td>
                    <td>
                      <a href={`/profile/${encodeURIComponent(row.user)}`} target="_blank" rel="noopener" style={{ fontWeight: 700, color: 'var(--color-text)', textDecoration: 'none' }} translate="no">{row.user}</a>
                      {row.is_disqualified && <span style={{ color: 'var(--color-danger)', fontSize: '.7rem', marginLeft: 4 }}>(Bị loại)</span>}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 800, color: 'var(--color-success)', fontSize: '1.05rem' }}>{row.score}</td>
                    <td style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '.82rem' }}>{row.penalty}</td>
                    {columns.map(column => {
                      const cell = row.problems?.[column.prefix] || {};
                      const points = cell.points || 0;
                      const tries = cell.tries || 0;
                      return (
                        <td key={column.prefix} style={{ textAlign: 'center', background: points > 0 ? 'rgba(16,185,129,.08)' : tries > 0 ? 'rgba(239,68,68,.08)' : 'transparent' }}>
                          {points > 0 ? (
                            <>
                              <div style={{ fontWeight: 800, color: 'var(--color-success)' }}>{`+${points}`}</div>
                              <div style={{ fontSize: '.68rem', color: 'var(--color-text-muted)' }}>{`${Math.max(tries, 1)} lần`}</div>
                            </>
                          ) : tries > 0 ? <div style={{ fontWeight: 700, color: 'var(--color-danger)' }}>{`-${tries}`}</div>
                            : <span style={{ color: 'var(--color-text-dim)' }}>—</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ContestRanking() {
  return (
    <ContestAdminLayout active="ranking" title="Bảng Điểm & Freeze" subtitle={key => `Theo dõi bảng điểm và điều phối đóng băng kỳ thi ${key}`}>
      {key => <RankingContent contestKey={key} />}
    </ContestAdminLayout>
  );
}

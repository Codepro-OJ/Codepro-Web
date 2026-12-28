import { ContestAdminLayout } from '@/features/contest-admin/ContestAdminLayout';
import { CA_CSS, caApi, type Envelope } from '@/features/contest-admin/model';
import { ErrorText, MessageRow } from '@/features/contest-admin/ui';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Báo Cáo & Thống Kê | Contest Admin', css: CA_CSS };

interface Reports {
  total_submissions: number;
  total_participants: number;
  results_breakdown: Record<string, number>;
  languages_breakdown: Record<string, number>;
  problems_stats: { prefix: string; code: string; name: string; total_submissions: number; accepted_count: number; ac_rate: number }[];
}

const COLORS: Record<string, string> = { AC: '#10b981', WA: '#ef4444', TLE: '#f59e0b', MLE: '#0e7490', CE: '#64748b', RTE: '#9a3412' };
const track = { background: 'var(--color-bg)', height: 8, borderRadius: 4, overflow: 'hidden', border: '1px solid var(--color-border-subtle)' };
const percent = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 100) : 0);

function Stat({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="ca-stat-card">
      <div className="ca-stat-label">{label}</div>
      <div className="ca-stat-value" style={color ? { color } : undefined}>{value}</div>
    </div>
  );
}

function ReportsContent({ contestKey }: { contestKey: string }) {
  const reports = useApi<Envelope<Reports>>(caApi(contestKey, '/reports'));
  const d = reports.data?.data;
  const ac = d?.results_breakdown.AC || 0;
  const loading = <span style={{ color: 'var(--color-text-muted)' }}>{reports.error ? <ErrorText error={reports.error} /> : 'Đang tổng hợp dữ liệu...'}</span>;

  return (
    <>
      <div className="ca-stat-grid">
        <Stat label="Tổng Thí Sinh" value={d ? d.total_participants : '—'} />
        <Stat label="Tổng Bài Nộp" value={d ? d.total_submissions.toLocaleString() : '—'} />
        <Stat label="Bài Nộp AC" value={d ? ac.toLocaleString() : '—'} color="var(--color-success)" />
        <Stat label="Tỷ Lệ Thành Công" value={d ? `${percent(ac, d.total_submissions)}%` : '—'} color="var(--color-primary)" />
      </div>

      <div className="ca-grid-2">
        <div className="ca-panel">
          <div className="ca-panel-header"><h3 className="ca-panel-title">Phân Bố Kết Quả Chấm</h3></div>
          <div className="ca-panel-body">
            {!d ? loading : Object.entries(d.results_breakdown).map(([result, count]) => {
              const pct = percent(count, d.total_submissions);
              return (
                <div key={result} style={{ marginBottom: '.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.82rem', fontWeight: 700, marginBottom: '.25rem' }}>
                    <span>{`${result} (${count} bài)`}</span>
                    <span style={{ color: 'var(--color-text-muted)' }}>{`${pct}%`}</span>
                  </div>
                  <div style={track} role="progressbar" aria-label={result} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div style={{ background: COLORS[result] || '#3b82f6', width: `${pct}%`, height: '100%' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="ca-panel">
          <div className="ca-panel-header"><h3 className="ca-panel-title">Ngôn Ngữ Lập Trình Sử Dụng</h3></div>
          <div className="ca-panel-body">
            {!d ? loading : !Object.keys(d.languages_breakdown).length
              ? <div style={{ color: 'var(--color-text-muted)', fontSize: '.85rem' }}>Chưa có dữ liệu ngôn ngữ.</div>
              : Object.entries(d.languages_breakdown).map(([language, count]) => (
                <div key={language} style={{ display: 'flex', justifyContent: 'space-between', padding: '.5rem 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
                  <strong style={{ color: 'var(--color-text)' }}>{language}</strong>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{`${count} bài nộp`}</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="ca-panel">
        <div className="ca-panel-header"><h3 className="ca-panel-title">Hiệu Suất Từng Đề Bài (Problem Performance)</h3></div>
        <div style={{ overflowX: 'auto' }}>
          <table className="ca-table">
            <thead>
              <tr>
                <th style={{ width: 70, textAlign: 'center' }}>Mã</th>
                <th>Tên Bài Tập</th>
                <th style={{ textAlign: 'center' }}>Tổng Lượt Nộp</th>
                <th style={{ textAlign: 'center' }}>Lượt Giải Đúng (AC)</th>
                <th style={{ textAlign: 'center', width: 240 }}>Tỷ Lệ Giải Được (%)</th>
              </tr>
            </thead>
            <tbody>
              {!d ? <MessageRow cols={5} padding="2rem" error={reports.error}>Đang tổng hợp dữ liệu...</MessageRow>
                : !d.problems_stats.length ? <MessageRow cols={5} padding="2rem">Chưa có dữ liệu bài tập.</MessageRow>
                  : d.problems_stats.map(p => (
                    <tr key={p.code}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--color-primary)', textAlign: 'center' }}>{p.prefix}</td>
                      <td><strong style={{ color: 'var(--color-text)' }} translate="no">{p.name}</strong> <span style={{ fontSize: '.72rem', color: 'var(--color-text-muted)' }} translate="no">({p.code})</span></td>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>{p.total_submissions}</td>
                      <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--color-success)' }}>{p.accepted_count}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '.65rem' }}>
                          <div style={{ ...track, flex: 1 }}><div style={{ background: '#10b981', width: `${p.ac_rate}%`, height: '100%' }} /></div>
                          <span style={{ fontSize: '.8rem', fontWeight: 700, color: 'var(--color-success)', width: 45 }}>{`${p.ac_rate}%`}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default function ContestReports() {
  return (
    <ContestAdminLayout active="reports" title="Báo Cáo & Thống Kê" subtitle={key => `Số liệu chi tiết về kết quả và lượt giải kỳ thi ${key}`}>
      {key => <ReportsContent contestKey={key} />}
    </ContestAdminLayout>
  );
}

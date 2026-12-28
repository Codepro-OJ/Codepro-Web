import { useState, type FormEvent } from 'react';
import { ContestAdminLayout } from '@/features/contest-admin/ContestAdminLayout';
import { CA_CSS, caApi, useAction, type Envelope } from '@/features/contest-admin/model';
import { CaModal, ErrorText, MessageRow } from '@/features/contest-admin/ui';
import { api, useApi } from '@/lib/api';
import { formatMemory, formatTestMemory } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bài Nộp & Chấm Lại | Contest Admin', css: CA_CSS };

interface SubmissionRow {
  id: number; user: string; problem_code: string; language: string; result: string | null;
  score: number; time_used: number; /** Megabytes. */ memory_used: number; date: string;
}
interface SubmissionDetail {
  id: number; user: string; problem_code: string; result: string | null; points: number;
  time: number | null; /** Kilobytes. */ memory: number | null; language: string; source_code: string;
  testcases: { case: number; status: string; time: number; /** Megabytes. */ memory: number; points: number }[];
}

const tiny = { padding: '.25rem .55rem', fontSize: '.75rem' };
const resultStyle = (result: string | null) => result === 'AC' ? { background: 'rgba(16,185,129,.15)', color: 'var(--color-success)' }
  : result === 'WA' ? { background: 'rgba(239,68,68,.15)', color: 'var(--color-danger)' } : { background: 'rgba(245,158,11,.15)', color: 'var(--color-warning)' };

function DetailModal({ contestKey, id, onClose, onRejudge }: { contestKey: string; id: number; onClose: () => void; onRejudge: () => void }) {
  const detail = useApi<Envelope<SubmissionDetail>>(caApi(contestKey, `/submissions/${id}`));
  const s = detail.data?.data;
  return (
    <CaModal title={s ? `Chi Tiết Bài Nộp #${s.id} - ${s.user} (${s.problem_code})` : 'Chi Tiết Bài Nộp'} onClose={onClose} maxWidth={850}>
      {!s ? (
        <p role={detail.error ? 'alert' : 'status'} style={{ color: detail.error ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
          {detail.error ? <ErrorText error={detail.error} /> : 'Đang tải bài nộp...'}
        </p>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '1.5rem', background: 'var(--color-bg)', padding: '.75rem 1rem', borderRadius: 8, border: '1px solid var(--color-border-subtle)', marginBottom: '1rem', flexWrap: 'wrap', fontSize: '.85rem' }}>
            <div>Kết quả: <strong style={{ color: s.result === 'AC' ? 'var(--color-success)' : 'var(--color-danger)' }}>{`${s.result ?? '—'} (${s.points}đ)`}</strong></div>
            <div>Ngôn ngữ: <strong>{s.language}</strong></div>
            <div>Thời gian: <strong>{`${s.time ?? 0}s`}</strong></div>
            <div>Bộ nhớ: <strong>{formatMemory(s.memory)}</strong></div>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase', marginBottom: '.4rem' }}>Mã nguồn bài nộp (Source Code):</div>
            <pre translate="no" style={{ background: 'var(--code-bg)', border: '1px solid var(--color-border-subtle)', borderRadius: 8, padding: '1rem', fontFamily: 'monospace', fontSize: '.84rem', maxHeight: 260, overflowY: 'auto', color: 'var(--color-text)', whiteSpace: 'pre-wrap' }}>
              {s.source_code || '// Không có mã nguồn'}
            </pre>
          </div>
          <div>
            <div style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase', marginBottom: '.4rem' }}>Chi tiết từng Testcase:</div>
            <div style={{ maxHeight: 180, overflowY: 'auto' }}>
              <table className="ca-table">
                <thead><tr><th>Test</th><th>Trạng thái</th><th>Thời gian</th><th>Bộ nhớ</th><th>Điểm</th></tr></thead>
                <tbody>
                  {!s.testcases.length ? <MessageRow cols={5} padding="1rem">Không có dữ liệu testcase chi tiết.</MessageRow>
                    : s.testcases.map(tc => (
                      <tr key={tc.case}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>#{tc.case}</td>
                        <td><span style={{ fontWeight: 700, color: tc.status === 'AC' ? 'var(--color-success)' : 'var(--color-danger)' }}>{tc.status}</span></td>
                        <td>{`${tc.time}s`}</td>
                        <td>{formatTestMemory(tc.memory)}</td>
                        <td>{`${tc.points}đ`}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem', marginTop: '1.25rem' }}>
        <button type="button" onClick={onClose} className="ca-btn ca-btn-secondary">Đóng</button>
        <button type="button" onClick={onRejudge} className="ca-btn ca-btn-primary">Chấm lại bài này</button>
      </div>
    </CaModal>
  );
}

function SubmissionsContent({ contestKey }: { contestKey: string }) {
  const [filters, setFilters] = useState({ user: '', problem: '', result: '' });
  const [applied, setApplied] = useState('');
  const [viewing, setViewing] = useState<number | null>(null);
  const submissions = useApi<Envelope<SubmissionRow[]>>(caApi(contestKey, `/submissions${applied}`));
  const { busy, run } = useAction();
  const list = submissions.data?.data;

  function search(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams(Object.entries(filters).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
    const next = params.toString() ? `?${params}` : '';
    if (next === applied) void submissions.reload();
    else setApplied(next);
  }

  async function rejudgeOne(id: number) {
    if (!confirm(t(`Xác nhận gửi chấm lại bài nộp #${id}?`))) return;
    await run(`rj-${id}`, () => api(caApi(contestKey, '/rejudge'), { method: 'POST', body: { submission_id: id } }));
    void submissions.reload();
  }

  async function rejudgeAll() {
    if (!confirm(t(`CẢNH BÁO NGUY HIỂM: Bạn có chắc chắn muốn rejudge TOÀN BỘ bài thi trong ${contestKey}?`))) return;
    await run('all', () => api(caApi(contestKey, '/rejudge'), { method: 'POST', body: {} }));
    void submissions.reload();
  }

  const set = (field: keyof typeof filters) => ({ value: filters[field], onChange: (e: { target: { value: string } }) => setFilters({ ...filters, [field]: e.target.value }) });

  return (
    <>
      <div className="ca-panel" style={{ marginBottom: '1.25rem' }}>
        <div className="ca-panel-body" style={{ padding: '.9rem 1.25rem' }}>
          <form onSubmit={search} style={{ display: 'flex', gap: '.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <input type="text" className="ca-input" style={{ maxWidth: 180 }} placeholder="Lọc theo thí sinh..." aria-label="Lọc theo thí sinh" {...set('user')} />
            <input type="text" className="ca-input" style={{ maxWidth: 160 }} placeholder="Lọc mã bài..." aria-label="Lọc mã bài" {...set('problem')} />
            <select className="ca-select" style={{ maxWidth: 150 }} aria-label="Lọc theo kết quả" {...set('result')}>
              <option value="">Tất cả kết quả</option>
              <option value="AC">AC (Chính xác)</option>
              <option value="WA">WA (Sai kết quả)</option>
              <option value="TLE">TLE (Quá thời gian)</option>
              <option value="MLE">MLE (Quá bộ nhớ)</option>
              <option value="CE">CE (Lỗi biên dịch)</option>
              <option value="RTE">RTE (Lỗi chạy)</option>
            </select>
            <button type="submit" className="ca-btn ca-btn-primary" style={{ padding: '.5rem 1rem' }}>Tìm kiếm</button>
            <div style={{ marginLeft: 'auto' }}>
              <button type="button" onClick={rejudgeAll} disabled={busy !== null} className="ca-btn ca-btn-danger">{busy === 'all' ? 'Đang gửi...' : 'Rejudge toàn bộ kỳ thi'}</button>
            </div>
          </form>
        </div>
      </div>

      <div className="ca-panel">
        <div className="ca-panel-header">
          <h3 className="ca-panel-title">Danh Sách Bài Nộp Trong Kỳ Thi</h3>
          <span style={{ fontSize: '.8rem', color: 'var(--color-text-muted)', fontWeight: 700 }}>{list ? `${list.length} bài nộp` : submissions.error ? '' : 'Đang tải...'}</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="ca-table">
            <thead>
              <tr>
                <th style={{ width: 85 }}>ID</th>
                <th>Thí Sinh</th>
                <th>Bài Tập</th>
                <th style={{ textAlign: 'center' }}>Ngôn Ngữ</th>
                <th style={{ textAlign: 'center' }}>Kết Quả</th>
                <th style={{ textAlign: 'center' }}>Điểm</th>
                <th style={{ textAlign: 'center' }}>Thời Gian</th>
                <th style={{ textAlign: 'center' }}>Bộ Nhớ</th>
                <th style={{ textAlign: 'center' }}>Thời Điểm</th>
                <th style={{ textAlign: 'right' }}>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {!list ? <MessageRow cols={10} error={submissions.error}>Đang tải bài nộp...</MessageRow>
                : !list.length ? <MessageRow cols={10}>Không có bài nộp nào phù hợp.</MessageRow>
                  : list.map(s => (
                    <tr key={s.id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-primary)' }}>#{s.id}</td>
                      <td><strong style={{ color: 'var(--color-text)' }} translate="no">{s.user}</strong></td>
                      <td><span style={{ fontWeight: 700, color: 'var(--color-text)' }} translate="no">{s.problem_code}</span></td>
                      <td style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '.78rem' }}>{s.language}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '.76rem', fontWeight: 800, padding: '.2rem .55rem', borderRadius: 6, ...resultStyle(s.result) }}>{s.result ?? '—'}</span>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 800, color: s.score > 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>{s.score}</td>
                      <td style={{ textAlign: 'center', fontSize: '.8rem', color: 'var(--color-text-secondary)' }}>{`${s.time_used}s`}</td>
                      <td style={{ textAlign: 'center', fontSize: '.8rem', color: 'var(--color-text-secondary)' }}>{`${s.memory_used}MB`}</td>
                      <td style={{ textAlign: 'center', fontSize: '.76rem', color: 'var(--color-text-muted)' }}>{s.date}</td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button type="button" onClick={() => setViewing(s.id)} className="ca-btn ca-btn-secondary" style={{ ...tiny, marginRight: 3 }}>Xem</button>
                        <button type="button" onClick={() => rejudgeOne(s.id)} disabled={busy !== null} className="ca-btn ca-btn-secondary" style={{ ...tiny, color: 'var(--color-primary)' }}>Rejudge</button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
      {viewing !== null && (
        <DetailModal contestKey={contestKey} id={viewing} onClose={() => setViewing(null)}
          onRejudge={() => { const id = viewing; setViewing(null); void rejudgeOne(id); }} />
      )}
    </>
  );
}

export default function ContestSubmissions() {
  return (
    <ContestAdminLayout active="submissions" title="Bài Nộp & Chấm Lại" subtitle={key => `Giám sát bài nộp và điều phối rejudge kỳ thi ${key}`}>
      {key => <SubmissionsContent contestKey={key} />}
    </ContestAdminLayout>
  );
}

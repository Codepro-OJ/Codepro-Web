import { useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { ContestAdminLayout } from '@/features/contest-admin/ContestAdminLayout';
import { CA_CSS, caApi, useAction, type Envelope } from '@/features/contest-admin/model';
import type { ContestProblem } from '@/features/contest-admin/types';
import { CaModal, ErrorText, MessageRow, small } from '@/features/contest-admin/ui';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Quản Lý Đề Bài | Contest Admin', css: CA_CSS };

interface Statement { code: string; name: string; statement: string; time_limit: number; memory_limit: number }
interface TestCaseFile { id: string; input_file: string; output_file: string | null; input_size: number; output_size: number }

const DIFFICULTY: Record<string, string> = {
  easy: 'rgba(16,185,129,.15)|var(--color-success)', medium: 'rgba(245,158,11,.15)|var(--color-warning)',
};
const problemPath = (key: string, code: string, tail: string) => caApi(key, `/problems/${encodeURIComponent(code)}${tail}`);
const labelStyle = { padding: '.4rem .9rem', fontSize: '.82rem' };

function AddProblemModal({ contestKey, onClose, onAdded }: { contestKey: string; onClose: () => void; onAdded: () => void }) {
  const [mode, setMode] = useState<'new' | 'existing'>('new');
  const [form, setForm] = useState({ prefix: '', code: '', name: '', points: '100', time: '1.0', description: '' });
  const { busy, run } = useAction();
  const field = (name: keyof typeof form) => ({ value: form[name], onChange: (e: { target: { value: string } }) => setForm({ ...form, [name]: e.target.value }) });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const base = { code: form.code.trim().toUpperCase(), prefix: form.prefix.trim().toUpperCase(), points: parseFloat(form.points) || 100 };
    const body = mode === 'new'
      ? { ...base, is_new: true, name: form.name.trim(), time_limit: parseFloat(form.time) || 1.0, description: form.description.trim() }
      : { ...base, is_new: false };
    if (await run('add', () => api(caApi(contestKey, '/problems'), { method: 'POST', body }))) {
      onClose();
      onAdded();
    }
  }

  const prefixInput = (
    <div className="ca-form-group">
      <label className="ca-form-label" htmlFor="p_prefix">Ký hiệu trong đề (Prefix)</label>
      <input type="text" id="p_prefix" className="ca-input" placeholder="A, B, C..." style={{ fontFamily: 'monospace', textTransform: 'uppercase' }} {...field('prefix')} />
    </div>
  );
  const pointsInput = (
    <div className="ca-form-group">
      <label className="ca-form-label" htmlFor="p_points">Điểm số (Score)</label>
      <input type="number" id="p_points" className="ca-input" {...field('points')} />
    </div>
  );

  return (
    <CaModal title="Thêm Đề Bài Vào Kỳ Thi" onClose={onClose} maxWidth={620}>
      <div role="tablist" style={{ display: 'flex', gap: '.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '.75rem' }}>
        <button type="button" role="tab" aria-selected={mode === 'new'} onClick={() => setMode('new')} className={`ca-btn ${mode === 'new' ? 'ca-btn-primary' : 'ca-btn-secondary'}`} style={labelStyle}>Tạo đề mới</button>
        <button type="button" role="tab" aria-selected={mode === 'existing'} onClick={() => setMode('existing')} className={`ca-btn ${mode === 'existing' ? 'ca-btn-primary' : 'ca-btn-secondary'}`} style={labelStyle}>Chọn bài có sẵn</button>
      </div>
      <form onSubmit={submit}>
        {mode === 'new' ? (
          <>
            <div className="ca-grid-2">
              {prefixInput}
              <div className="ca-form-group">
                <label className="ca-form-label" htmlFor="p_code">Mã bài (Code) *</label>
                <input type="text" id="p_code" required className="ca-input" placeholder="VD: SUM_ARRAY" style={{ fontFamily: 'monospace', textTransform: 'uppercase' }} {...field('code')} />
              </div>
            </div>
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="p_name">Tên bài tập *</label>
              <input type="text" id="p_name" required className="ca-input" placeholder="Ví dụ: Tổng Các Số Trong Dãy" {...field('name')} />
            </div>
            <div className="ca-grid-2">
              {pointsInput}
              <div className="ca-form-group">
                <label className="ca-form-label" htmlFor="p_time">Giới hạn thời gian (s)</label>
                <input type="number" step={0.1} id="p_time" className="ca-input" {...field('time')} />
              </div>
            </div>
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="p_desc">Nội dung đề bài (Markdown / KaTeX)</label>
              <textarea id="p_desc" className="ca-textarea" rows={4} placeholder="Cho mảng A gồm N phần tử..." {...field('description')} />
            </div>
          </>
        ) : (
          <>
            <div className="ca-grid-2">{prefixInput}{pointsInput}</div>
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="p_link_code">Mã bài tập từ hệ thống (Problem Code) *</label>
              <input type="text" id="p_link_code" required className="ca-input" placeholder="Ví dụ: APLUS, SUMA, KNAPSACK..." {...field('code')} />
            </div>
          </>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem', marginTop: '1.25rem' }}>
          <button type="button" onClick={onClose} className="ca-btn ca-btn-secondary">Hủy</button>
          <button type="submit" className="ca-btn ca-btn-primary" disabled={busy !== null}>{busy ? 'Đang gửi...' : mode === 'new' ? 'Tạo đề bài' : 'Gán vào kỳ thi'}</button>
        </div>
      </form>
    </CaModal>
  );
}

function StatementModal({ contestKey, code, onClose, onSaved }: { contestKey: string; code: string; onClose: () => void; onSaved: () => void }) {
  const loaded = useApi<Envelope<Statement>>(problemPath(contestKey, code, '/statement'));
  const [edit, setEdit] = useState<{ name: string; time: string; memory: string; statement: string } | null>(null);
  const { busy, run } = useAction();
  const data = loaded.data?.data;
  const form = edit ?? (data ? { name: data.name, time: String(data.time_limit), memory: String(data.memory_limit), statement: data.statement } : null);
  const field = (name: 'name' | 'time' | 'memory' | 'statement') => ({ value: form?.[name] ?? '', onChange: (e: { target: { value: string } }) => setEdit({ ...form!, [name]: e.target.value }) });

  async function save(event: FormEvent) {
    event.preventDefault();
    // The legacy page only sent the statement and silently dropped name and limit edits.
    const body = { statement: form!.statement, name: form!.name, time_limit: Number(form!.time), memory_limit: Number(form!.memory) };
    if (await run('save', () => api(problemPath(contestKey, code, '/statement'), { method: 'PUT', body }))) {
      onClose();
      onSaved();
    }
  }

  return (
    <CaModal title={`Chỉnh Sửa Đề Bài: ${code}`} onClose={onClose} maxWidth={750}>
      {!form ? (
        <p role={loaded.error ? 'alert' : 'status'} style={{ color: loaded.error ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
          {loaded.error ? <ErrorText error={loaded.error} /> : 'Đang tải đề bài...'}
        </p>
      ) : (
        <form onSubmit={save}>
          <div className="ca-form-group">
            <label className="ca-form-label" htmlFor="stmt_prob_name">Tên bài tập</label>
            <input type="text" id="stmt_prob_name" className="ca-input" {...field('name')} />
          </div>
          <div className="ca-grid-2">
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="stmt_prob_time">Giới hạn thời gian (s)</label>
              <input type="number" step={0.1} id="stmt_prob_time" className="ca-input" {...field('time')} />
            </div>
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="stmt_prob_memory">Giới hạn bộ nhớ (KB)</label>
              <input type="number" id="stmt_prob_memory" className="ca-input" {...field('memory')} />
            </div>
          </div>
          <div className="ca-form-group">
            <label className="ca-form-label" htmlFor="stmt_prob_content">Nội dung đề bài (Markdown)</label>
            <textarea id="stmt_prob_content" className="ca-textarea" rows={10} style={{ fontFamily: 'monospace' }} {...field('statement')} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem' }}>
            <button type="button" onClick={onClose} className="ca-btn ca-btn-secondary">Hủy</button>
            <button type="submit" className="ca-btn ca-btn-primary" disabled={busy !== null}>{busy ? 'Đang lưu...' : 'Lưu Đề Bài'}</button>
          </div>
        </form>
      )}
    </CaModal>
  );
}

function TestcasesModal({ contestKey, code, onClose }: { contestKey: string; code: string; onClose: () => void }) {
  const path = problemPath(contestKey, code, '/testcases');
  const cases = useApi<Envelope<TestCaseFile[]>>(path);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const { busy, run } = useAction();

  async function add() {
    if (!input && !output) return alert(t('Vui lòng nhập input hoặc output!'));
    if (await run('add', () => api(path, { method: 'POST', body: { input, output } }))) {
      setInput('');
      setOutput('');
    }
    void cases.reload();
  }

  async function remove(id: string) {
    if (!confirm(t(`Bạn có chắc chắn muốn xóa testcase #${id}?`))) return;
    await run(`del-${id}`, () => api(path, { method: 'DELETE', body: { id } }));
    void cases.reload();
  }

  const list = cases.data?.data;
  return (
    <CaModal title={`Bộ Test Bài Tập: ${code}`} onClose={onClose} maxWidth={750}>
      <div style={{ background: 'var(--color-bg)', padding: '1rem', border: '1px solid var(--color-border-subtle)', borderRadius: 8, marginBottom: '1.25rem' }}>
        <h4 style={{ margin: '0 0 .75rem 0', color: 'var(--color-primary)', fontSize: '.88rem' }}>Thêm Testcase Mới</h4>
        <div className="ca-grid-2">
          <div className="ca-form-group">
            <label className="ca-form-label" htmlFor="new_tc_in">Đầu vào (Input)</label>
            <textarea id="new_tc_in" className="ca-textarea" rows={3} style={{ fontFamily: 'monospace' }} placeholder="Nhập dữ liệu vào..." value={input} onChange={e => setInput(e.target.value)} />
          </div>
          <div className="ca-form-group">
            <label className="ca-form-label" htmlFor="new_tc_out">Đầu ra (Output)</label>
            <textarea id="new_tc_out" className="ca-textarea" rows={3} style={{ fontFamily: 'monospace' }} placeholder="Nhập kết quả mẫu..." value={output} onChange={e => setOutput(e.target.value)} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" onClick={add} disabled={busy !== null} className="ca-btn ca-btn-success" style={labelStyle}>{busy === 'add' ? 'Đang lưu...' : 'Lưu testcase'}</button>
        </div>
      </div>
      <div style={{ maxHeight: 240, overflowY: 'auto' }}>
        <table className="ca-table">
          <thead>
            <tr><th>ID</th><th>Tệp Input</th><th>Tệp Output</th><th>Kích thước</th><th style={{ textAlign: 'right' }}>Thao tác</th></tr>
          </thead>
          <tbody>
            {!list ? <MessageRow cols={5} padding="1.5rem" error={cases.error}>Đang tải testcase...</MessageRow>
              : !list.length ? <MessageRow cols={5} padding="1.5rem">Chưa có testcase nào.</MessageRow>
                : list.map(test => (
                  <tr key={test.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-primary)' }} translate="no">#{test.id}</td>
                    <td style={{ fontFamily: 'monospace' }} translate="no">{test.input_file}</td>
                    <td style={{ fontFamily: 'monospace' }} translate="no">{test.output_file || '—'}</td>
                    <td>{`${test.input_size} B / ${test.output_size} B`}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" onClick={() => remove(test.id)} disabled={busy !== null} className="ca-btn ca-btn-danger" style={{ padding: '.2rem .5rem', fontSize: '.74rem' }}>Xóa</button>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </CaModal>
  );
}

function ProblemsContent({ contestKey }: { contestKey: string }) {
  const problems = useApi<Envelope<ContestProblem[]>>(caApi(contestKey, '/problems'));
  const [modal, setModal] = useState<{ kind: 'add' } | { kind: 'statement' | 'tests'; code: string } | null>(null);
  const { busy, run } = useAction();
  const close = () => setModal(null);
  const list = problems.data?.data;

  async function remove(code: string) {
    if (!confirm(t(`Bạn có chắc chắn muốn gỡ bài tập ${code} khỏi kỳ thi?`))) return;
    await run(`rm-${code}`, () => api(caApi(contestKey, '/problems'), { method: 'DELETE', body: { code } }));
    void problems.reload();
  }

  async function rejudge(code: string) {
    if (!confirm(t(`Bạn có chắc chắn muốn rejudge toàn bộ bài nộp của ${code}?`))) return;
    await run(`rj-${code}`, () => api(caApi(contestKey, '/rejudge'), { method: 'POST', body: { problem_code: code } }));
  }

  return (
    <>
      <div className="ca-panel">
        <div className="ca-panel-header">
          <h3 className="ca-panel-title">Danh Sách Đề Bài Trong Kỳ Thi</h3>
          <div>
            <button type="button" onClick={() => setModal({ kind: 'add' })} className="ca-btn ca-btn-primary"><Icon name="plus" /> Thêm Đề Bài</button>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="ca-table">
            <thead>
              <tr>
                <th style={{ width: 70, textAlign: 'center' }}>Mã</th>
                <th>Tên Bài Tập</th>
                <th style={{ textAlign: 'center' }}>Điểm</th>
                <th style={{ textAlign: 'center' }}>Độ Khó</th>
                <th style={{ textAlign: 'center' }}>Trạng Thái</th>
                <th style={{ textAlign: 'center' }}>Đã Giải</th>
                <th style={{ textAlign: 'center' }}>Bài Nộp</th>
                <th style={{ textAlign: 'right' }}>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {!list ? <MessageRow cols={8} error={problems.error}>Đang tải danh sách bài...</MessageRow>
                : !list.length ? <MessageRow cols={8}>Chưa có đề bài nào trong kỳ thi.</MessageRow>
                  : list.map(problem => {
                    const [bg, fg] = (DIFFICULTY[problem.difficulty] || 'rgba(239,68,68,.15)|var(--color-danger)').split('|');
                    return (
                      <tr key={problem.id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--color-primary)', textAlign: 'center', fontSize: '1.05rem' }}>{problem.prefix}</td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--color-text)' }} translate="no">{problem.name}</div>
                          <div style={{ fontSize: '.74rem', color: 'var(--color-text-muted)', fontFamily: 'monospace' }} translate="no">{`${problem.code} • ${problem.time_limit}s • ${Math.round(problem.memory_limit / 1024)}MB`}</div>
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 700 }}>{problem.points}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ fontSize: '.76rem', fontWeight: 700, padding: '.2rem .6rem', borderRadius: 6, background: bg, color: fg }}>{(problem.difficulty || '—').toUpperCase()}</span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span className={`ca-badge ${problem.status === 'Ready' ? 'ca-badge-running' : 'ca-badge-finished'}`}>{problem.status === 'Ready' ? 'READY' : 'DRAFT'}</span>
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--color-success)' }}>{problem.solved_count}</td>
                        <td style={{ textAlign: 'center', fontWeight: 700 }}>{problem.submissions_count}</td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <button type="button" onClick={() => setModal({ kind: 'statement', code: problem.code })} className="ca-btn ca-btn-secondary" style={{ ...small, marginRight: 3 }}>Đề bài</button>
                          <button type="button" onClick={() => setModal({ kind: 'tests', code: problem.code })} className="ca-btn ca-btn-secondary" style={{ ...small, marginRight: 3 }}>Testcase</button>
                          <button type="button" onClick={() => rejudge(problem.code)} disabled={busy !== null} className="ca-btn ca-btn-secondary" style={{ ...small, marginRight: 3 }}>Rejudge</button>
                          <button type="button" onClick={() => remove(problem.code)} disabled={busy !== null} className="ca-btn ca-btn-danger" style={small}>Gỡ</button>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>
      {modal?.kind === 'add' && <AddProblemModal contestKey={contestKey} onClose={close} onAdded={() => void problems.reload()} />}
      {modal?.kind === 'statement' && <StatementModal contestKey={contestKey} code={modal.code} onClose={close} onSaved={() => void problems.reload()} />}
      {modal?.kind === 'tests' && <TestcasesModal contestKey={contestKey} code={modal.code} onClose={close} />}
    </>
  );
}

export default function ContestProblems() {
  return (
    <ContestAdminLayout active="problems" title="Quản Lý Đề Bài" subtitle={key => `Danh sách các bài toán trong kỳ thi ${key}`}>
      {key => <ProblemsContent contestKey={key} />}
    </ContestAdminLayout>
  );
}

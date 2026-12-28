import { useEffect, useState, type FormEvent } from 'react';
import { AdminGuard } from '@/components/AdminGuard';
import { Markdown } from '@/components/Markdown';
import { THEME_CSS, problemPath, type Envelope, type StudioProblem } from '@/features/admin-content/model';
import { useJudgeFile } from '@/features/admin-content/package';
import { StudioSolution } from '@/features/admin-content/StudioSolution';
import { StudioTests } from '@/features/admin-content/StudioTests';
import { api, ApiError, useApi } from '@/lib/api';
import { query } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Problem Setter Studio | Admin CodeProOJ',
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/admin/problem_studio.css', ...THEME_CSS,
  ],
};

type Tab = 'basic' | 'statement' | 'testcases' | 'judge' | 'solution' | 'publish';
const TABS: [Tab, string][] = [
  ['basic', '1. Thông tin cơ bản'], ['statement', '2. Đề bài'], ['testcases', '3. Bộ Testcases'],
  ['judge', '4. Checker & Validator'], ['solution', '5. Solution chuẩn'], ['publish', '6. Preview & Publish'],
];
const INPUT = { width: '100%', background: 'var(--color-card)', border: '1px solid var(--color-border)', color: 'var(--color-text)', padding: '0.65rem 1rem', borderRadius: 'var(--radius-md)' };
const LABEL = { display: 'block', fontSize: '0.875rem', marginBottom: '0.4rem', fontWeight: 600 };
const SELECT = { background: 'var(--color-card)', border: '1px solid var(--color-border)', color: 'var(--color-text)', padding: '0.4rem 0.8rem', borderRadius: 6 };
const BUILT_IN_CHECKER: Record<string, string> = {
  standard: 'So khớp từng từ của kết quả với đáp án, bỏ qua khoảng trắng và xuống dòng thừa. Không cần mã nguồn.',
  float: 'So khớp từng số với sai số tuyệt đối hoặc tương đối 10^-6. Không cần mã nguồn.',
};
const CHECKER_TEMPLATE = `#include "testlib.h"

int main(int argc, char* argv[]) {
    registerTestlibCmd(argc, argv);
    // inf: input, ouf: bài làm của thí sinh, ans: đáp án
    long long expected = ans.readLong();
    long long found = ouf.readLong();
    if (expected != found) quitf(_wa, "expected %lld, found %lld", expected, found);
    quitf(_ok, "correct");
}
`;

const template = (title: string) => `# ${title}

## Đề bài
Cho hai số nguyên $A$ và $B$. Hãy tính và in ra tổng $A + B$.

## Dữ liệu vào
Gồm một dòng duy nhất chứa hai số nguyên $A$ và $B$ ($1 \\le A, B \\le 10^9$).

## Dữ liệu ra
In ra một số nguyên duy nhất là kết quả $A + B$.

## Ví dụ
### Input
\`\`\`
2 3
\`\`\`
### Output
\`\`\`
5
\`\`\`

## Giới hạn
- Thời gian chạy: 1.0s
- Bộ nhớ tối đa: 256MB
`;

function BasicForm({ problem, onSaved }: { problem: StudioProblem | null; onSaved: () => void }) {
  const [form, setForm] = useState({
    code: problem?.code || '', title: problem?.title || '', time: String(problem?.time_limit ?? '1.0'),
    memory: String(problem?.memory_limit ?? 256), difficulty: problem?.difficulty || 'medium',
    points: String(problem?.points ?? 100), tags: (problem?.tags || []).join(', '),
  });
  const [saving, setSaving] = useState(false);
  const set = (field: keyof typeof form) => (event: { target: { value: string } }) => setForm(previous => ({ ...previous, [field]: event.target.value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const code = form.code.trim().toUpperCase();
    const body = { title: form.title.trim(), time_limit: parseFloat(form.time), memory_limit: parseInt(form.memory, 10), difficulty: form.difficulty, points: parseFloat(form.points) };
    setSaving(true);
    try {
      if (!problem) {
        await api('/api/v1/problems', { method: 'POST', body: { ...body, code, tags: form.tags.split(',').map(tag => tag.trim()).filter(Boolean) } });
        alert(t(`Tạo bài tập ${code} và cấu trúc Package thành công!`));
        location.href = `/admin/problems/create?code=${encodeURIComponent(code)}`;
        return;
      }
      await api(problemPath(problem.code), { method: 'PATCH', body });
      alert(t('Cập nhật thông tin thành công!'));
      onSaved();
    } catch (error) {
      alert(t((error as Error).message || 'Lỗi khi tạo bài tập'));
    }
    setSaving(false);
  };

  return (
    <div className="card">
      <h2 style={{ marginBottom: '1.5rem' }}>Thông tin cơ bản</h2>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div className="studio-grid studio-grid-code">
          <div>
            <label htmlFor="probCode" style={LABEL}>Mã bài (Code)*</label>
            <input id="probCode" type="text" value={form.code} onChange={set('code')} disabled={Boolean(problem)} required placeholder="Ví dụ: SUMA, KNAPSACK" translate="no"
              style={{ ...INPUT, fontFamily: 'monospace', fontWeight: 700, textTransform: 'uppercase' }} />
          </div>
          <div>
            <label htmlFor="probTitle" style={LABEL}>Tên bài tập (Title)*</label>
            <input id="probTitle" type="text" value={form.title} onChange={set('title')} required placeholder="Ví dụ: Tổng hai số nguyên lớn" style={INPUT} />
          </div>
        </div>
        <div className="studio-grid studio-grid-limits">
          <div><label htmlFor="probTime" style={LABEL}>Thời gian (giây)</label><input id="probTime" type="number" step="0.1" value={form.time} onChange={set('time')} required style={INPUT} /></div>
          <div><label htmlFor="probMemory" style={LABEL}>Bộ nhớ (MB)</label><input id="probMemory" type="number" value={form.memory} onChange={set('memory')} required style={INPUT} /></div>
          <div>
            <label htmlFor="probDifficulty" style={LABEL}>Độ khó</label>
            <select id="probDifficulty" value={form.difficulty} onChange={set('difficulty')} style={INPUT}>
              <option value="easy">Dễ (Easy)</option><option value="medium">Trung bình (Medium)</option>
              <option value="hard">Khó (Hard)</option><option value="expert">Chuyên gia (Expert)</option>
            </select>
          </div>
          <div><label htmlFor="probPoints" style={LABEL}>Điểm tối đa</label><input id="probPoints" type="number" value={form.points} onChange={set('points')} required style={INPUT} /></div>
        </div>
        <div>
          <label htmlFor="probTags" style={LABEL}>Chủ đề / Tags (Cách nhau bởi dấu phẩy)</label>
          {/* The update API does not change tags, so they are only editable when the problem is created. */}
          <input id="probTags" type="text" value={form.tags} onChange={set('tags')} readOnly={Boolean(problem)} title={problem ? 'Chủ đề chỉ đặt được khi tạo bài' : undefined}
            placeholder="dp, math, greedy, implementation" style={{ ...INPUT, opacity: problem ? 0.7 : 1 }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
          <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontWeight: 700 }}>
            {saving ? 'Đang lưu...' : problem ? 'Cập nhật Thông tin Cơ bản' : 'Lưu thông tin & Khởi tạo Package'}
          </button>
        </div>
      </form>
    </div>
  );
}

function Statement({ code, initial }: { code: string; initial: string }) {
  const [markdown, setMarkdown] = useState(initial);
  const [saving, setSaving] = useState(false);
  const save = async () => {
    if (!code) return alert(t('Vui lòng khởi tạo thông tin cơ bản trước!'));
    setSaving(true);
    try {
      // Without `html` the server stores the Markdown itself; pages render it through the sanitizer.
      await api(`${problemPath(code)}/statement`, { method: 'PUT', body: { markdown } });
      alert(t('Đã lưu đề bài vào statement/statement.md thành công!'));
    } catch (error) {
      alert(t(`Lỗi: ${(error as Error).message}`));
    } finally { setSaving(false); }
  };
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0 }}>Nội dung Đề bài (Markdown &amp; LaTeX)</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>Hỗ trợ Markdown tiêu chuẩn, công thức toán LaTeX ($x^2 + y^2 = z^2$), khối code và bảng.</p>
        </div>
        <button type="button" onClick={save} disabled={saving} className="btn btn-primary" style={{ padding: '0.6rem 1.5rem', fontWeight: 700 }}>Lưu đề bài</button>
      </div>
      <div className="studio-grid">
        <div>
          <label htmlFor="statementMarkdown" style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--color-text-muted)' }}>Trình soạn thảo Markdown</label>
          <textarea id="statementMarkdown" className="code-editor-box studio-statement-pane" value={markdown} onChange={event => setMarkdown(event.target.value)} translate="no" />
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--color-text-muted)' }}>Xem trước nội dung (Preview)</div>
          <div className="studio-statement-pane" style={{ overflowY: 'auto', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '1.5rem', lineHeight: 1.7 }}>
            {markdown.trim() ? <Markdown source={markdown} /> : <span style={{ color: 'var(--color-text-muted)' }}>Nội dung preview sẽ hiển thị ở đây...</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function JudgeConfig({ code, active }: { code: string; active: boolean }) {
  const checker = useJudgeFile(code, 'checker', active);
  const validator = useJudgeFile(code, 'validator', active);
  const [checkerType, setCheckerType] = useState('');
  const [validatorLang, setValidatorLang] = useState('');
  const type = checkerType || checker.file?.type || 'standard';
  const lang = validatorLang || (validator.file?.filename.endsWith('.py') ? 'python' : 'cpp');
  const need = () => { if (!code) alert(t('Vui lòng khởi tạo bài tập trước!')); return Boolean(code); };

  return (
    <div className="studio-grid">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h3 style={{ margin: 0 }}>Trình chấm Checker</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', marginTop: '0.2rem' }}>So khớp kết quả thí sinh với đáp án chuẩn.</p>
          </div>
          <button type="button" onClick={() => need() && checker.save(checker.file?.filename || 'checker.cpp', type)} disabled={checker.saving || Boolean(code && !checker.file)} className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>Lưu Checker</button>
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="checkerType" style={{ fontSize: '0.85rem', fontWeight: 600, marginRight: '1rem' }}>Loại checker:</label>
          <select id="checkerType" value={type} style={SELECT} onChange={event => {
            setCheckerType(event.target.value);
            if (event.target.value === 'custom' && !checker.text.trim()) checker.setText(CHECKER_TEMPLATE);
          }}>
            <option value="standard">Standard (Bỏ qua khoảng trắng thừa)</option>
            <option value="float">Số thực sai số 10^-6</option>
            <option value="custom">Custom Checker (C++ / Testlib)</option>
          </select>
        </div>
        {checker.error && <p role="alert" style={{ color: 'var(--color-danger)' }}>{checker.error}</p>}
        {type === 'custom'
          ? <textarea className="code-editor-box" aria-label="Mã nguồn checker" value={checker.text} onChange={event => checker.setText(event.target.value)} spellCheck={false} translate="no" style={{ height: 320 }} />
          : <p style={{ color: 'var(--color-text-muted)' }}>{BUILT_IN_CHECKER[type]}</p>}
      </div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h3 style={{ margin: 0 }}>Trình kiểm tra Validator</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', marginTop: '0.2rem' }}>Kiểm tra định dạng và giới hạn các file input.</p>
          </div>
          <button type="button" onClick={() => need() && validator.save(lang === 'python' ? 'validator.py' : 'validator.cpp')} disabled={validator.saving} className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>Lưu Validator</button>
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="validatorLang" style={{ fontSize: '0.85rem', fontWeight: 600, marginRight: '1rem' }}>Ngôn ngữ:</label>
          <select id="validatorLang" value={lang} onChange={event => setValidatorLang(event.target.value)} style={SELECT}>
            <option value="cpp">C++ (Testlib / IO)</option>
            <option value="python">Python 3</option>
          </select>
        </div>
        {validator.error && <p role="alert" style={{ color: 'var(--color-danger)' }}>{validator.error}</p>}
        <textarea className="code-editor-box" aria-label="Mã nguồn validator" value={validator.text} onChange={event => validator.setText(event.target.value)} spellCheck={false} translate="no" style={{ height: 320 }} />
      </div>
    </div>
  );
}

function Publish({ code, active, publishNow, onPublished }: { code: string; active: boolean; publishNow: number; onPublished: () => void }) {
  const detail = useApi<Envelope<StudioProblem>>(active && code ? problemPath(code) : null);
  const [busy, setBusy] = useState(false);
  const problem = detail.data?.data;

  const run = async (hide: boolean) => {
    setBusy(true);
    try {
      await api(`${problemPath(code)}/${hide ? 'unpublish' : 'publish'}`, { method: 'POST' });
      alert(t(hide ? 'Đã ẩn tạm thời bài tập khỏi kho công khai. Có thể công khai lại khi cần.'
        : 'XUẤT BẢN THÀNH CÔNG!\nBài tập hiện đã xuất hiện trên trang chủ và kho bài tập cho toàn bộ thí sinh làm bài.'));
      onPublished();
    } catch (error) {
      const checklist = (error as ApiError).body?.error?.checklist as StudioProblem['checklist'] | undefined;
      alert(t((error as Error).message) + (checklist ? `\n\n${checklist.map(item => `${item.ok ? '✓' : '✗'} ${item.name}: ${item.desc}`).join('\n')}` : ''));
    } finally { setBusy(false); }
  };
  // The banner's quick-publish button switches here and publishes once.
  useEffect(() => { if (publishNow && code) void run(false); }, [publishNow]); // eslint-disable-line react-hooks/exhaustive-deps

  const source = problem?.statement?.markdown || problem?.statement?.html || '';
  return (
    <div className="studio-grid studio-grid-side">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0 }}>Giao diện Thí sinh (Student View Preview)</h2>
          <span className="badge badge-pending">Live Simulation</span>
        </div>
        <div style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '2rem', lineHeight: 1.8 }}>
          {!code ? <p style={{ color: 'var(--color-text-muted)' }}>Vui lòng khởi tạo thông tin cơ bản trước!</p>
            : detail.error ? <p role="alert" style={{ color: 'var(--color-danger)' }}>{detail.error.message}</p>
              : !problem ? <p role="status" style={{ color: 'var(--color-text-muted)' }}>Đang tải...</p> : (
                <>
                  <h1 style={{ color: 'var(--color-primary)', marginBottom: '0.5rem' }} translate="no">{`${problem.code}: ${problem.title}`}</h1>
                  <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                    <span>Giới hạn thời gian: <strong>{`${problem.time_limit}s`}</strong></span>
                    <span>Giới hạn bộ nhớ: <strong>{`${problem.memory_limit} MB`}</strong></span>
                    <span>Điểm: <strong style={{ color: 'var(--color-success)' }}>{problem.points}</strong></span>
                  </div>
                  {source.trim() ? <Markdown source={source} /> : <p>Chưa có nội dung đề bài</p>}
                </>
              )}
        </div>
      </div>
      <div className="card" style={{ borderTop: '4px solid var(--color-primary)' }}>
        <h3 style={{ marginBottom: '1rem' }}>Kiểm tra điều kiện xuất bản (Publish Checklist)</h3>
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
          {!problem ? <li>Đang kiểm tra...</li> : problem.checklist.map(item => (
            <li key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.1rem', color: item.ok ? 'var(--color-success)' : 'var(--color-danger)' }} aria-label={item.ok ? 'Đạt' : 'Chưa đạt'}>{item.ok ? '✓' : '✗'}</span>
              <div><strong>{item.name}</strong>: <span style={{ color: 'var(--color-text-muted)' }}>{item.desc}</span></div>
            </li>
          ))}
        </ul>
        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem' }}>
          {problem?.is_public
            ? <button type="button" onClick={() => run(true)} disabled={busy} className="btn btn-secondary" style={{ width: '100%', marginTop: '0.75rem' }}>Ẩn tạm thời khỏi kho bài tập</button>
            : <button type="button" onClick={() => run(false)} disabled={busy || !code} className="btn btn-primary" style={{ width: '100%', background: '#10b981', padding: '0.8rem', fontSize: '1rem', fontWeight: 700 }}>Xuất bản Đề bài (Publish Problem)</button>}
        </div>
      </div>
    </div>
  );
}

function Studio() {
  const [code] = useState(() => query('code') || query('id'));
  const [tab, setTab] = useState<Tab>('basic');
  const [publishNow, setPublishNow] = useState(0);
  const detail = useApi<Envelope<StudioProblem>>(code ? problemPath(code) : null);
  const problem = detail.data?.data || null;
  const activeCode = problem?.code || '';

  useEffect(() => { if (detail.error) alert(t(`Không tìm thấy bài tập: ${code}`)); }, [detail.error, code]);

  const status = !problem ? ['badge badge-pending', 'DRAFT'] : problem.is_public ? ['badge badge-ac', 'CÔNG KHAI']
    : problem.status === 'draft' ? ['badge badge-pending', 'BẢN NHÁP'] : ['badge badge-pending', 'ẨN TẠM THỜI'];

  if (code && detail.loading && !problem) return <p role="status" style={{ textAlign: 'center', padding: '4rem 1rem' }}>Đang tải...</p>;
  return (
    <>
      <header className="navbar" style={{ borderBottom: '2px solid #dc2626' }}>
        <div className="container nav-container" style={{ flexWrap: 'wrap' }}>
          <a href="/admin/problems" className="nav-brand">
            <img src="/frontend/assets/logos/mark-on-dark.svg" width="28" height="22" alt="" />
            <span>Soạn đề</span>
          </a>
          <div className="nav-actions">
            <a href="/admin/problems" className="btn btn-secondary">&larr; Danh sách đề bài</a>
            <a href="/admin" className="btn btn-secondary">Admin Dashboard</a>
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '3rem' }}>
        <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
              <h1 style={{ fontSize: '1.5rem', margin: 0 }} translate={problem ? 'no' : undefined}>{problem ? `${problem.code} - ${problem.title}` : 'Tạo bài tập mới'}</h1>
              <span className={status[0]}>{status[1]}</span>
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: 0 }}>
              {problem ? `Gói bài tập problem-data/problems/${problem.code}/` : 'Nhập thông tin cơ bản để khởi tạo gói Problem Package trên hệ thống.'}
            </p>
          </div>
          {problem && (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {!problem.is_public && <button type="button" onClick={() => { setTab('publish'); setPublishNow(count => count + 1); }} className="btn btn-primary" style={{ background: '#10b981', fontWeight: 700 }}>Publish ra cộng đồng</button>}
              <a href={`/frontend/html/problems/problem.html?code=${encodeURIComponent(problem.code)}`} target="_blank" rel="noopener" className="btn btn-secondary">Xem như thí sinh</a>
            </div>
          )}
        </div>

        <div role="tablist" aria-label="Các bước biên soạn" style={{ display: 'flex', borderBottom: '1px solid var(--color-border)', marginBottom: '1.5rem', overflowX: 'auto' }}>
          {TABS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} aria-controls={`section-${id}`} onClick={() => setTab(id)} className={`studio-tab-btn${tab === id ? ' active' : ''}`}>{label}</button>
          ))}
        </div>

        {/* Every section stays mounted so unsaved edits survive a tab switch, as in the old page. */}
        <div id="section-basic" role="tabpanel" className={`studio-section${tab === 'basic' ? ' active' : ''}`}>
          <BasicForm key={problem?.id ?? 'new'} problem={problem} onSaved={detail.reload} />
        </div>
        <div id="section-statement" role="tabpanel" className={`studio-section${tab === 'statement' ? ' active' : ''}`}>
          <Statement key={problem?.id ?? 'new'} code={activeCode} initial={problem?.statement?.markdown || problem?.statement?.html || template(problem?.title || problem?.code || 'Tên bài tập')} />
        </div>
        <div id="section-testcases" role="tabpanel" className={`studio-section${tab === 'testcases' ? ' active' : ''}`}>
          <StudioTests code={activeCode} active={tab === 'testcases'} />
        </div>
        <div id="section-judge" role="tabpanel" className={`studio-section${tab === 'judge' ? ' active' : ''}`}>
          <JudgeConfig code={activeCode} active={tab === 'judge'} />
        </div>
        <div id="section-solution" role="tabpanel" className={`studio-section${tab === 'solution' ? ' active' : ''}`}>
          <StudioSolution code={activeCode} active={tab === 'solution'} />
        </div>
        <div id="section-publish" role="tabpanel" className={`studio-section${tab === 'publish' ? ' active' : ''}`}>
          <Publish code={activeCode} active={tab === 'publish'} publishNow={publishNow} onPublished={() => location.reload()} />
        </div>
      </main>

      <footer style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', padding: '2rem 0', marginTop: 'auto' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)', fontSize: '0.875rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>&copy; 2026 Coding Platform Admin Portal. CodeProOJ Problem Setter Engine.</div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <a href="/admin/problems">Quản lý bài tập</a>
            <a href="/frontend/html/home/index.html">Trang chủ</a>
          </div>
        </div>
      </footer>
    </>
  );
}

export default function ProblemStudio() {
  return <AdminGuard>{() => <Studio />}</AdminGuard>;
}

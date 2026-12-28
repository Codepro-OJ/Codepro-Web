import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { t } from '@/lib/i18n';
import { problemPath, type Envelope } from './model';

const PY = `import sys

def main():
    data = sys.stdin.read().split()
    if not data:
        return
    a, b = int(data[0]), int(data[1])
    print(a + b)

if __name__ == '__main__':
    main()
`;
const CPP = `#include <iostream>
using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    long long a, b;
    if (cin >> a >> b) {
        cout << a + b << "\\n";
    }
    return 0;
}
`;

interface JudgeCase { name?: string; id?: string | number; verdict: string; time_ms?: number; message?: string }
interface JudgeResult { status: string; verdict?: string; testcases?: JudgeCase[]; error_message?: string; compiler_output?: string; checker_output?: string }
type Outcome = { state: 'running' } | { state: 'error'; message: string } | { state: 'done'; result: JudgeResult };

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** Tab 5 of the studio: official solution, saved to solutions/ and run on every test by the judge. */
export function StudioSolution({ code, active }: { code: string; active: boolean }) {
  const [filename, setFilename] = useState('official.py');
  // One text per file, so choosing another file never discards what was typed. Null until loaded.
  const [sources, setSources] = useState<Record<string, string> | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const loaded = useRef(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const source = sources?.[filename] ?? (code && !sources ? '' : filename.endsWith('.cpp') ? CPP : PY);
  const setSource = (text: string) => setSources(previous => ({ ...previous, [filename]: text }));

  useEffect(() => {
    if (!active || !code || loaded.current) return;
    loaded.current = true;
    api<Envelope<{ solutions: { filename: string; code: string }[] }>>(`${problemPath(code)}/solutions`).then(body => {
      const { solutions } = body.data;
      if (solutions[0]) setFilename(solutions[0].filename);
      setSources(Object.fromEntries(solutions.map(item => [item.filename, item.code])));
    }).catch(error => {
      loaded.current = false;
      alert(t(`Lỗi tải solution: ${error.message}`));
    });
  }, [active, code]);

  const save = async (quiet = false) => {
    if (!code) { alert(t('Vui lòng khởi tạo bài tập trước!')); return false; }
    try {
      await api(`${problemPath(code)}/solutions`, { method: 'POST', body: { filename, code: source } });
      if (!quiet) alert(t(`Đã lưu solution ${filename} vào thư mục solutions/ thành công!`));
      return true;
    } catch (error) {
      alert(t(`Lỗi lưu: ${(error as Error).message}`));
      return false;
    }
  };

  const verify = async () => {
    if (!(await save(true))) return;
    setOutcome({ state: 'running' });
    try {
      const started = await api<Envelope<{ job_id: string }>>(`${problemPath(code)}/solutions/test`, { method: 'POST', body: { filename } });
      const job = encodeURIComponent(started.data.job_id);
      for (let attempt = 0; attempt < 90 && alive.current; attempt++) {
        await sleep(1000);
        const poll = await api<Envelope<{ result?: JudgeResult }>>(`${problemPath(code)}/solutions/test?job_id=${job}`);
        const result = poll.data.result;
        if (result && ['Completed', 'Failed', 'Cancelled'].includes(result.status)) {
          if (!alive.current) return;
          const cases = result.testcases || [];
          // Compile, checker or system failure: no test ran, so show the reason instead of "0/0".
          if (!cases.length) throw new Error([result.error_message, result.checker_output || result.compiler_output].filter(Boolean).join('\n') || 'Máy chấm không trả về testcase nào.');
          setOutcome({ state: 'done', result });
          const passed = cases.filter(test => test.verdict === 'AC').length;
          alert(t(result.verdict === 'AC'
            ? `XÁC THỰC THÀNH CÔNG: Solution mẫu đạt 100% AC trên toàn bộ ${cases.length} testcase! Đề bài đã đủ điều kiện Publish.`
            : `CẢNH BÁO: Solution chỉ vượt qua ${passed}/${cases.length} testcase. Vui lòng kiểm tra lại testcase hoặc code giải trước khi publish!`));
          return;
        }
      }
      throw new Error('Judge Worker chưa trả kết quả sau 90 giây. Có thể kiểm tra trạng thái trong Judge Admin.');
    } catch (error) {
      if (alive.current) setOutcome({ state: 'error', message: (error as Error).message });
    }
  };

  const cases = outcome?.state === 'done' ? outcome.result.testcases || [] : [];
  const passed = cases.filter(test => test.verdict === 'AC').length;
  const allAc = outcome?.state === 'done' && outcome.result.verdict === 'AC';
  const running = outcome?.state === 'running';
  const blocked = running || Boolean(code && !sources);

  return (
    <>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ margin: 0 }}>Lời giải mẫu (Official Solution)</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>Chạy kiểm thử solution với toàn bộ testcase để đảm bảo đạt 100% Accepted trước khi Publish.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => void save()} disabled={blocked} className="btn btn-secondary">Lưu Solution</button>
            <button type="button" onClick={verify} disabled={blocked} className="btn btn-primary" style={{ background: 'var(--color-primary)', fontWeight: 700 }}>
              {running ? '⏳ Đang chấm thử toàn bộ testcases...' : 'Chạy kiểm thử với toàn bộ testcases'}
            </button>
          </div>
        </div>
        <div style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <label htmlFor="solutionFilename" style={{ fontSize: '0.85rem', fontWeight: 600 }}>File solution:</label>
          <select id="solutionFilename" value={filename} onChange={event => setFilename(event.target.value)}
            style={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', color: 'var(--color-text)', padding: '0.4rem 0.8rem', borderRadius: 6 }}>
            <option value="official.py">official.py (Python 3)</option>
            <option value="official.cpp">official.cpp (C++17)</option>
            {Object.keys(sources || {}).filter(name => !['official.py', 'official.cpp'].includes(name)).map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <textarea className="code-editor-box" aria-label="Mã nguồn solution" value={source} disabled={Boolean(code && !sources)} onChange={event => setSource(event.target.value)} spellCheck={false} translate="no" style={{ height: 300 }} />
      </div>

      {outcome && (
        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Kết quả kiểm thử Solution</h3>
            {outcome.state !== 'running' && (
              <span className={`badge ${allAc ? 'badge-ac' : 'badge-wa'}`}>
                {outcome.state === 'error' ? 'LỖI THỰC THI' : allAc ? `100% ACCEPTED (${passed}/${cases.length} tests)` : `CHƯA ĐẠT (${passed}/${cases.length} tests)`}
              </span>
            )}
          </div>
          <table className="data-table">
            <thead><tr><th style={{ width: 100 }}>Testcase</th><th style={{ width: 120 }}>Trạng thái</th><th style={{ width: 140 }}>Thời gian</th><th>Nhận xét (Feedback)</th></tr></thead>
            <tbody>
              {outcome.state === 'running' ? <tr><td colSpan={4} role="status" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--color-primary)' }}>Đang gửi solution tới Judge Manager...</td></tr>
                : outcome.state === 'error' ? <tr><td colSpan={4} role="alert" style={{ color: 'var(--color-danger)', padding: '1rem', whiteSpace: 'pre-wrap' }}>{outcome.message}</td></tr>
                  : cases.map((test, index) => {
                    const color = test.verdict === 'AC' ? 'var(--color-success)' : 'var(--color-danger)';
                    return (
                      <tr key={index}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{`#${test.name ?? test.id ?? index + 1}`}</td>
                        <td><span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontWeight: 700, fontSize: '0.8rem', background: `color-mix(in srgb, ${color} 13%, transparent)`, color, border: `1px solid color-mix(in srgb, ${color} 27%, transparent)` }}>{test.verdict}</span></td>
                        <td style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{`${((test.time_ms || 0) / 1000).toFixed(4)}s`}</td>
                        <td style={{ fontSize: '0.85rem' }} translate="no">{test.message || '-'}</td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import { problemPath, type Envelope, type JudgeFile, type Testcase } from './model';

/** Checker or validator source of one problem package; loads once when `enabled` first turns true. */
export function useJudgeFile(code: string, kind: 'checker' | 'validator', enabled = true) {
  const [file, setFile] = useState<JudgeFile | null>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const loaded = useRef('');

  useEffect(() => {
    if (!code || !enabled || loaded.current === code) return;
    loaded.current = code;
    setFile(null);
    setError('');
    api<Envelope<JudgeFile>>(`${problemPath(code)}/${kind}`).then(body => {
      setFile(body.data);
      setText(body.data.code);
    }).catch(failure => setError(failure.message));
  }, [code, kind, enabled]);

  const save = async (filename: string, type = 'custom') => {
    setSaving(true);
    try {
      await api(`${problemPath(code)}/${kind}`, { method: 'POST', body: { code: text, filename, type } });
      alert(t(kind === 'checker' ? 'Đã lưu checker thành công!' : 'Đã lưu validator thành công!'));
    } catch (failure) {
      alert(t(`Lỗi: ${(failure as Error).message}`));
    } finally { setSaving(false); }
  };
  return { file, text, setText, error, saving, save };
}

export const useTestcases = (code: string) =>
  useApi<Envelope<{ testcases: Testcase[]; total: number }>>(code ? `${problemPath(code)}/testcases` : null);

const PREVIEW = { margin: 0, fontSize: '0.8rem', maxHeight: 50, overflow: 'hidden', background: 'var(--color-bg-secondary)', padding: '4px 8px', borderRadius: 4 };

/** Test files of a package; the delete column appears only with `onDelete`. */
export function TestcaseTable({ tests, onDelete }: {
  tests: ReturnType<typeof useTestcases>; onDelete?: (id: string) => void;
}) {
  const list = tests.data?.data.testcases;
  const columns = onDelete ? 6 : 5;
  const message = tests.error ? `Lỗi tải testcases: ${tests.error.message}` : !list ? 'Đang tải danh sách testcase...' : !list.length ? 'Chưa có testcase nào.' : '';
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th style={{ width: 80 }}>Tên test</th>
          <th>Input mẫu (.in)</th>
          <th>Output mẫu (.out)</th>
          <th style={{ width: 110 }}>Dung lượng</th>
          <th style={{ width: 130 }}>Điểm / Subtask</th>
          {onDelete && <th style={{ width: 70, textAlign: 'right' }}>Xóa</th>}
        </tr>
      </thead>
      <tbody>
        {message ? <tr><td colSpan={columns} style={{ textAlign: 'center', color: tests.error ? 'var(--color-danger)' : 'var(--color-text-muted)', padding: '2rem' }}>{message}</td></tr>
          : list!.map(test => (
            <tr key={test.id}>
              <td style={{ fontFamily: 'monospace', fontWeight: 700 }} translate="no">{test.id}</td>
              <td><pre style={PREVIEW} translate="no">{test.in_preview || '(rỗng)'}</pre></td>
              <td><pre style={PREVIEW} translate="no">{test.out_preview || '(rỗng)'}</pre></td>
              <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{`${test.in_size}B / ${test.out_size}B`}</td>
              <td style={{ fontSize: '0.8rem' }}>{`${test.points} điểm · ST ${test.subtask}${test.sample ? ' · Sample' : ''}`}</td>
              {onDelete && (
                <td style={{ textAlign: 'right' }}>
                  <button type="button" onClick={() => onDelete(test.id)} className="btn btn-secondary" aria-label={`Xóa testcase ${test.id}`}
                    style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', color: 'var(--color-danger)', borderColor: '#ef4444' }}>✕</button>
                </td>
              )}
            </tr>
          ))}
      </tbody>
    </table>
  );
}

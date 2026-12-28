import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { t } from '@/lib/i18n';
import { problemPath } from './model';
import { TestcaseTable, useTestcases } from './package';

const FIELD = { width: '100%', background: 'var(--color-card)', border: '1px solid var(--color-border)', color: 'var(--color-text)', padding: '0.5rem', borderRadius: 'var(--radius-md)' };
const AREA = { width: '100%', height: 90, background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text)', fontFamily: 'monospace', padding: '0.5rem', borderRadius: 'var(--radius-md)', resize: 'vertical' as const };

/** Tab 3 of the studio: list, add, delete and ZIP-import test files. */
export function StudioTests({ code, active }: { code: string; active: boolean }) {
  const tests = useTestcases(active ? code : '');
  const [form, setForm] = useState({ id: '', points: '10', subtask: '1', sample: false, input: '', output: '' });
  const [busy, setBusy] = useState(false);
  const zip = useRef<HTMLInputElement>(null);
  const { reload } = tests;
  useEffect(() => { if (active && code) void reload(); }, [active, code, reload]);

  const need = () => { if (!code) alert(t('Vui lòng khởi tạo thông tin cơ bản trước!')); return Boolean(code); };
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try { await action(); } catch (error) { alert(t(`Lỗi: ${(error as Error).message}`)); } finally { setBusy(false); }
  };

  const add = () => need() && run(async () => {
    await api(`${problemPath(code)}/testcases`, { method: 'POST', body: {
      id: form.id.trim() || undefined, input: form.input, output: form.output,
      points: Number(form.points || 10), subtask: Number(form.subtask || 1), sample: form.sample,
    } });
    alert(t('Đã lưu testcase thành công!'));
    setForm(previous => ({ ...previous, id: '', input: '', output: '' }));
    await reload();
  });

  const remove = (id: string) => {
    if (!confirm(t(`Xóa testcase ${id}?`))) return;
    void run(async () => {
      await api(`${problemPath(code)}/testcases/${encodeURIComponent(id)}`, { method: 'DELETE' });
      await reload();
    });
  };

  const upload = () => {
    if (!need()) return;
    const file = zip.current?.files?.[0];
    if (!file) return alert(t('Vui lòng chọn file .zip!'));
    const data = new FormData();
    data.append('file', file);
    void run(async () => {
      const body = await api(`${problemPath(code)}/testcases/upload`, { method: 'POST', body: data });
      alert(body?.data?.message || t('Đã nhập testcase.'));
      zip.current!.value = '';
      await reload();
    });
  };

  const set = (field: keyof typeof form) => (event: { target: { value: string } }) => setForm(previous => ({ ...previous, [field]: event.target.value }));
  const count = tests.data?.data.testcases.length ?? 0;

  return (
    <div className="studio-grid studio-grid-side">
      <div>
        <div className="card" style={{ padding: 0, overflowX: 'auto', marginBottom: '1.5rem' }}>
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Danh sách Testcase trong thư mục <code>cases/</code></h3>
            <span className="badge badge-ac">{`${count} tests`}</span>
          </div>
          {code ? <TestcaseTable tests={tests} onDelete={remove} />
            : <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem' }}>Chưa có testcase nào.</p>}
        </div>
      </div>
      <div>
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>+ Thêm Testcase thủ công</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label style={{ fontSize: '0.8rem' }}>Tên test (ID)
              <input type="text" value={form.id} onChange={set('id')} placeholder="Ví dụ: 01, 02" style={{ ...FIELD, fontFamily: 'monospace', display: 'block', marginTop: '0.25rem' }} />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.8rem' }}>Điểm tối đa
                <input type="number" min="0" step="0.5" value={form.points} onChange={set('points')} style={FIELD} />
              </label>
              <label style={{ fontSize: '0.8rem' }}>Subtask
                <input type="number" min="1" step="1" value={form.subtask} onChange={set('subtask')} style={FIELD} />
              </label>
            </div>
            <label style={{ fontSize: '0.8rem' }}><input type="checkbox" checked={form.sample} onChange={event => setForm(previous => ({ ...previous, sample: event.target.checked }))} /> Test ví dụ (sample)</label>
            <label style={{ fontSize: '0.8rem' }}>Dữ liệu vào (Input .in)
              <textarea value={form.input} onChange={set('input')} style={{ ...AREA, display: 'block', marginTop: '0.25rem' }} />
            </label>
            <label style={{ fontSize: '0.8rem' }}>Đáp án chuẩn (Output .out)
              <textarea value={form.output} onChange={set('output')} style={{ ...AREA, display: 'block', marginTop: '0.25rem' }} />
            </label>
            <button type="button" onClick={add} disabled={busy} className="btn btn-primary" style={{ marginTop: '0.5rem', width: '100%' }}>Thêm testcase này</button>
          </div>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '0.5rem' }}>Upload hàng loạt (ZIP)</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', marginBottom: '1rem' }}>
            Nén các file <code>01.in</code>, <code>01.out</code>, <code>02.in</code>, <code>02.out</code> vào một file <code>.zip</code> và tải lên.
          </p>
          <input ref={zip} type="file" accept=".zip" aria-label="Chọn file ZIP testcase" style={{ display: 'block', width: '100%', fontSize: '0.85rem', marginBottom: '1rem', color: 'var(--color-text)' }} />
          <button type="button" onClick={upload} disabled={busy} className="btn btn-secondary" style={{ width: '100%' }}>Giải nén &amp; Nhập vào hệ thống</button>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { ADMIN_CSS, FORMATS, THEME_CSS, addMinutes, contestPath, fetchAllProblems, fromLocalInput, toLocalInput, type AdminProblem } from '@/features/admin-content/model';
import { api } from '@/lib/api';
import { query } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Thiết Lập Kỳ Thi (Contest Studio) | CodeProOJ Admin',
  css: [...ADMIN_CSS, '/frontend/css/pages/admin-content-contest-create.css', ...THEME_CSS],
};

interface ContestDetail {
  name?: string; description?: string; format_name?: string; is_rated?: boolean; is_visible?: boolean;
  display_target?: string; time_limit?: number | null; start_time?: string; end_time?: string;
  problems?: { code: string }[];
}

export default function ContestStudio() {
  const [editKey] = useState(() => query('key'));
  const [form, setForm] = useState(() => {
    const start = toLocalInput(new Date().toISOString());
    return { key: editKey, name: '', description: '', format: 'icpc', duration: '180', start, end: addMinutes(start, 180), rated: true, visible: true, target: 'both' };
  });
  const [available, setAvailable] = useState<AdminProblem[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [picker, setPicker] = useState('');
  const [loading, setLoading] = useState(Boolean(editKey));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchAllProblems(controller.signal).then(setAvailable).catch(error => {
      if (!controller.signal.aborted) console.warn('Error loading problems:', error);
    });
    if (editKey) {
      api<{ data: { object: ContestDetail } }>(`/api/v2/contest/${contestPath(editKey)}`, { signal: controller.signal }).then(body => {
        const contest = body.data.object;
        setForm(previous => ({
          ...previous, name: contest.name || '', description: contest.description || '', format: contest.format_name || 'icpc',
          rated: contest.is_rated !== false, visible: contest.is_visible !== false, target: contest.display_target || 'both',
          duration: contest.time_limit ? String(Math.round(contest.time_limit / 60)) : previous.duration,
          start: toLocalInput(contest.start_time) || previous.start, end: toLocalInput(contest.end_time) || previous.end,
        }));
        setSelected((contest.problems || []).map(problem => problem.code));
      }).catch(error => {
        if (!controller.signal.aborted) alert(t(`Không thể tải thông tin kỳ thi: ${error.message}`));
      }).finally(() => setLoading(false));
    }
    return () => controller.abort();
  }, [editKey]);

  const set = (field: keyof typeof form) => (event: { target: { value: string } }) => setForm(previous => ({ ...previous, [field]: event.target.value }));
  // Changing the start or the duration moves the end time, as on the old page.
  const setTiming = (field: 'start' | 'duration') => (event: { target: { value: string } }) => setForm(previous => {
    const next = { ...previous, [field]: event.target.value };
    return { ...next, end: next.start ? addMinutes(next.start, parseInt(next.duration || '180', 10) || 0) : next.end };
  });

  const add = () => {
    if (!picker) return;
    if (selected.includes(picker)) return alert(t(`Bài tập ${picker} đã có trong kỳ thi!`));
    setSelected([...selected, picker]);
    setPicker('');
  };

  const save = async () => {
    const key = form.key.trim();
    const name = form.name.trim();
    if (!key || !name) return alert(t('Vui lòng nhập đầy đủ Mã kỳ thi và Tên kỳ thi!'));
    const seconds = (parseInt(form.duration || '180', 10) || 180) * 60;
    setSaving(true);
    try {
      await api(editKey ? `/api/v2/contest/${contestPath(editKey)}` : '/api/v2/contests', {
        method: editKey ? 'PUT' : 'POST',
        body: {
          key, name, description: form.description.trim(), format_name: form.format,
          // Creation reads duration_seconds, updates read time_limit.
          time_limit: seconds, duration_seconds: seconds,
          start_time: fromLocalInput(form.start), end_time: fromLocalInput(form.end),
          is_rated: form.rated, is_visible: form.visible, display_target: form.target, problems: selected,
        },
      });
      alert(t('✓ Đã lưu cấu hình kỳ thi thành công!'));
      location.href = '/admin/contests';
    } catch (error) {
      alert(t(`Lỗi: ${(error as Error).message || 'Không thể lưu kỳ thi'}`));
      setSaving(false);
    }
  };

  const saveButton = (style = {}) => <button type="button" onClick={save} disabled={saving || loading} className="btn-top btn-top-primary" style={style}>{saving ? 'Đang lưu...' : 'Lưu kỳ thi'}</button>;
  const names = new Map(available.map(problem => [problem.code, problem.name]));

  return (
    <AdminLayout active="/admin/contests/create">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div className="topbar-title">
          <h1>{editKey ? `Chỉnh Sửa Kỳ Thi: ${editKey}` : <><Icon name="trophy" /> Thiết Lập Kỳ Thi (Contest Studio)</>}</h1>
          <p>Tạo kỳ thi mới hoặc chỉnh sửa cấu hình luật thi, thời gian và đề bài theo chuẩn CodeProOJ.</p>
        </div>
        <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
          <a href="/admin/contests" className="btn-top btn-top-secondary">&larr; Danh sách kỳ thi</a>
          {editKey && <a href={`/admin/contests/${contestPath(editKey)}/anti-cheat`} className="btn-top btn-top-secondary" style={{ display: 'inline-flex' }}>Chống gian lận</a>}
          {saveButton()}
        </div>
      </div>
      {loading && <p role="status" style={{ color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Đang tải thông tin kỳ thi...</p>}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="panel-box">
            <div className="panel-hdr"><h3><Icon name="edit" /> 1. Thông tin chung về kỳ thi</h3></div>
            <div className="panel-bdy" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
                <div className="form-group">
                  <label htmlFor="contestKey">Mã kỳ thi (Slug / Key)*</label>
                  <input id="contestKey" type="text" className="form-input" value={form.key} onChange={set('key')} disabled={Boolean(editKey)} placeholder="ví dụ: hsg-tin-2026" required translate="no" />
                  <div style={{ fontSize: '.75rem', color: 'var(--color-text-dim)' }}>{'Dùng trên URL: /contests/{slug}'}</div>
                </div>
                <div className="form-group">
                  <label htmlFor="contestName">Tên kỳ thi (Full Name)*</label>
                  <input id="contestName" type="text" className="form-input" value={form.name} onChange={set('name')} placeholder="ví dụ: Kỳ Thi Học Sinh Giỏi Tin Học 2026" required />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="contestDesc">Mô tả &amp; Thể lệ kỳ thi (Markdown)</label>
                <textarea id="contestDesc" rows={5} className="form-input" value={form.description} onChange={set('description')} placeholder="Nêu rõ thể thức, đối tượng tham gia, thang điểm, và các quy định chống gian lận..." />
              </div>
            </div>
          </div>

          <div className="panel-box">
            <div className="panel-hdr"><h3><span>⏱️</span> 2. Thể thức &amp; Thời gian thi đấu</h3></div>
            <div className="panel-bdy" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                <div className="form-group">
                  <label htmlFor="contestFormat">Thể thức thi</label>
                  <select id="contestFormat" className="form-input" value={form.format} onChange={set('format')}>
                    {FORMATS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="contestDurationMin">Thời lượng (Phút)</label>
                  <input id="contestDurationMin" type="number" className="form-input" value={form.duration} onChange={setTiming('duration')} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label htmlFor="contestStartTime">Thời gian bắt đầu</label>
                  <input id="contestStartTime" type="datetime-local" className="form-input" value={form.start} onChange={setTiming('start')} />
                </div>
                <div className="form-group">
                  <label htmlFor="contestEndTime">Thời gian kết thúc</label>
                  <input id="contestEndTime" type="datetime-local" className="form-input" value={form.end} onChange={set('end')} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', paddingTop: '.5rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '.5rem', cursor: 'pointer', fontSize: '.85rem', color: 'var(--color-text-secondary)' }}>
                  <input type="checkbox" checked={form.rated} onChange={event => setForm(previous => ({ ...previous, rated: event.target.checked }))} />
                  <strong>Tính Rating CodeProOJ (Rated Contest)</strong>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '.5rem', cursor: 'pointer', fontSize: '.85rem', color: 'var(--color-text-secondary)' }}>
                  <input type="checkbox" checked={form.visible} onChange={event => setForm(previous => ({ ...previous, visible: event.target.checked }))} />
                  <strong>Công khai kỳ thi cho mọi người</strong>
                </label>
              </div>
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label htmlFor="contestDisplayTarget">Nơi hiển thị cuộc thi</label>
                <select id="contestDisplayTarget" className="form-input" value={form.target} onChange={set('target')}>
                  <option value="both">Hiện trên web và client</option>
                  <option value="web">Chỉ hiện trên web</option>
                  <option value="client">Chỉ hiện trên client</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="panel-box">
            <div className="panel-hdr"><h3><Icon name="book" /> 3. Bài tập trong kỳ thi</h3></div>
            <div className="panel-bdy">
              <div style={{ fontSize: '.82rem', color: 'var(--color-text-muted)', marginBottom: '.75rem' }}>Chọn các bài toán từ kho bài tập để gán vào kỳ thi (A, B, C, D...):</div>
              <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1rem' }}>
                <select className="form-input" aria-label="Chọn bài tập từ kho" style={{ flex: 1, minWidth: 0 }} value={picker} onChange={event => setPicker(event.target.value)}>
                  <option value="">-- Chọn bài tập từ kho --</option>
                  {available.map(problem => <option key={problem.code} value={problem.code}>{`${problem.code} - ${problem.name}`}</option>)}
                </select>
                <button type="button" onClick={add} className="btn-top btn-top-primary" style={{ padding: '.5rem .85rem' }}><Icon name="plus" /> Thêm</button>
              </div>
              <div style={{ minHeight: 150 }}>
                {!selected.length ? <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--color-text-dim)', fontSize: '.85rem' }}>Chưa có bài tập nào được chọn.</div>
                  : selected.map((code, index) => (
                    <div key={code} className="prob-chip">
                      <div>
                        <strong style={{ color: 'var(--color-primary)', fontFamily: 'monospace', fontSize: '1.05rem', marginRight: 6 }}>{`${String.fromCharCode(65 + index)}.`}</strong>
                        <span style={{ fontWeight: 700, color: 'var(--color-text)' }} translate="no">{code}</span>
                        <span style={{ fontSize: '.78rem', color: 'var(--color-text-muted)', marginLeft: 4 }} translate="no">{`- ${names.get(code) || code}`}</span>
                      </div>
                      <button type="button" onClick={() => setSelected(selected.filter(item => item !== code))} className="btn-act btn-act-danger" style={{ padding: '.2rem .4rem' }} title="Xóa bài" aria-label={`Xóa bài ${code}`}>✕</button>
                    </div>
                  ))}
              </div>
              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border-subtle)' }}>
                {saveButton({ width: '100%', padding: '.75rem', fontSize: '.95rem', textAlign: 'center' })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

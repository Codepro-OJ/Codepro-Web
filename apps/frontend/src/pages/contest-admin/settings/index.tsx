import { useEffect, useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { ContestAdminLayout } from '@/features/contest-admin/ContestAdminLayout';
import { CA_CSS, caApi, notifyContestChanged, useAction, type Envelope } from '@/features/contest-admin/model';
import { ErrorText } from '@/features/contest-admin/ui';
import { api, useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Cấu Hình & Lịch Thi | Contest Admin', css: CA_CSS };

interface Settings {
  key: string; name: string; description: string; format: string; time_limit: number;
  start_time: string; end_time: string; scoreboard_freeze: string; access_code: string;
  is_rated: boolean; is_visible: boolean; display_target: string;
}

/** ISO time to the local value of <input type="datetime-local">. */
function forInput(iso: string) {
  if (!iso) return '';
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
/** Local datetime-local value back to ISO with the browser's offset, so the server does not read it as UTC. */
const fromInput = (value: string) => (value ? new Date(value).toISOString() : '');

const toForm = (s: Settings) => ({
  ...s, time_limit: String(s.time_limit), description: s.description || '', access_code: s.access_code || '',
  start_time: forInput(s.start_time), end_time: forInput(s.end_time), scoreboard_freeze: forInput(s.scoreboard_freeze),
  display_target: s.display_target || 'both',
});
type Form = ReturnType<typeof toForm>;

function SettingsForm({ contestKey }: { contestKey: string }) {
  const settings = useApi<Envelope<Settings>>(caApi(contestKey, '/settings'));
  const [form, setForm] = useState<Form | null>(null);
  const { busy, run } = useAction();
  useEffect(() => { if (settings.data) setForm(toForm(settings.data.data)); }, [settings.data]);

  if (!form) {
    return (
      <div className="ca-panel"><div className="ca-panel-body" role={settings.error ? 'alert' : 'status'} style={{ color: settings.error ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
        {settings.error ? <ErrorText error={settings.error} /> : 'Đang tải cấu hình...'}
      </div></div>
    );
  }
  const text = (field: keyof Form) => ({ value: form[field] as string, onChange: (e: { target: { value: string } }) => setForm({ ...form, [field]: e.target.value }) });
  const check = (field: 'is_rated' | 'is_visible') => ({ checked: form[field], onChange: (e: { target: { checked: boolean } }) => setForm({ ...form, [field]: e.target.checked }) });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const f = form!;
    const saved = await run('save', () => api(caApi(contestKey, '/settings'), {
      method: 'PUT',
      body: {
        name: f.name.trim(), description: f.description.trim(), format: f.format,
        time_limit: parseInt(f.time_limit, 10) || 10800,
        start_time: fromInput(f.start_time), end_time: fromInput(f.end_time), scoreboard_freeze: fromInput(f.scoreboard_freeze) || null,
        access_code: f.access_code.trim(), is_rated: f.is_rated, is_visible: f.is_visible, display_target: f.display_target,
      },
    }));
    if (saved) { void settings.reload(); notifyContestChanged(); }
  }

  return (
    <div className="ca-panel">
      <div className="ca-panel-header">
        <h3 className="ca-panel-title"><Icon name="settings" /> Thiết Lập Thông Tin Kỳ Thi</h3>
      </div>
      <div className="ca-panel-body">
        <form onSubmit={submit}>
          <div className="ca-grid-2">
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="set_key">Mã Kỳ Thi (Key / ID)</label>
              <input type="text" id="set_key" className="ca-input" readOnly value={form.key} style={{ background: 'var(--input-bg)', color: 'var(--color-primary)', fontFamily: 'monospace' }} />
            </div>
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="set_name">Tên Kỳ Thi *</label>
              <input type="text" id="set_name" required className="ca-input" {...text('name')} />
            </div>
          </div>
          <div className="ca-form-group">
            <label className="ca-form-label" htmlFor="set_description">Mô Tả Kỳ Thi (Description / Rules)</label>
            <textarea id="set_description" className="ca-textarea" rows={4} {...text('description')} />
          </div>
          <div className="ca-grid-2">
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="set_format">Thể Thức Chấm Điểm (Format)</label>
              <select id="set_format" className="ca-select" {...text('format')}>
                <option value="icpc">ICPC (Xếp hạng phạt thời gian)</option>
                <option value="ioi">IOI (Điểm từng phần Partial)</option>
                <option value="atcoder">AtCoder (Điểm + Phạt theo phút)</option>
              </select>
            </div>
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="set_time_limit">Thời Gian Làm Bài (giây)</label>
              <input type="number" id="set_time_limit" className="ca-input" step={60} {...text('time_limit')} />
            </div>
          </div>
          <div className="ca-grid-2">
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="set_start_time">Thời Gian Bắt Đầu (Start Time)</label>
              <input type="datetime-local" id="set_start_time" className="ca-input" {...text('start_time')} />
            </div>
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="set_end_time">Thời Gian Kết Thúc (End Time)</label>
              <input type="datetime-local" id="set_end_time" className="ca-input" {...text('end_time')} />
            </div>
          </div>
          <div className="ca-grid-2">
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="set_freeze_time">Thời Điểm Đóng Băng Bảng Điểm (Scoreboard Freeze)</label>
              <input type="datetime-local" id="set_freeze_time" className="ca-input" {...text('scoreboard_freeze')} />
              <small style={{ color: 'var(--color-text-dim)', fontSize: '.72rem' }}>Để trống nếu không tự động đóng băng</small>
            </div>
            <div className="ca-form-group">
              <label className="ca-form-label" htmlFor="set_access_code">Mã Truy Cập Bí Mật (Access Code)</label>
              <input type="text" id="set_access_code" className="ca-input" placeholder="Để trống nếu kỳ thi mở" {...text('access_code')} />
            </div>
          </div>
          <div className="ca-grid-2" style={{ marginTop: '1rem' }}>
            <div className="ca-form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '.6rem', cursor: 'pointer' }}>
                <input type="checkbox" style={{ width: 16, height: 16 }} {...check('is_rated')} />
                <span style={{ fontSize: '.88rem', color: 'var(--color-text)' }}>Tính Điểm Xếp Hạng (Rated Contest)</span>
              </label>
            </div>
            <div className="ca-form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '.6rem', cursor: 'pointer' }}>
                <input type="checkbox" style={{ width: 16, height: 16 }} {...check('is_visible')} />
                <span style={{ fontSize: '.88rem', color: 'var(--color-text)' }}>Hiển Thị Công Khai (Is Visible)</span>
              </label>
            </div>
          </div>
          <div className="ca-form-group" style={{ marginTop: '1rem' }}>
            <label className="ca-form-label" htmlFor="set_display_target">Nơi hiển thị cuộc thi</label>
            <select id="set_display_target" className="ca-input" {...text('display_target')}>
              <option value="both">Trên web và client</option>
              <option value="web">Chỉ trên web</option>
              <option value="client">Chỉ trên client</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem', gap: '.75rem' }}>
            <button type="submit" className="ca-btn ca-btn-primary" style={{ padding: '.6rem 1.5rem' }} disabled={busy !== null}>
              {busy ? 'Đang lưu...' : 'Lưu Cấu Hình Kỳ Thi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ContestSettings() {
  return (
    <ContestAdminLayout active="settings" title="Cấu Hình & Lịch Thi" subtitle={key => `Thiết lập thông số cho kỳ thi ${key}`}>
      {key => <SettingsForm contestKey={key} />}
    </ContestAdminLayout>
  );
}

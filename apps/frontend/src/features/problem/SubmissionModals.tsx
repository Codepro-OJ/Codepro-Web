import { useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { useApi } from '@/lib/api';
import { formatDate, formatMemory, formatTestMemory, formatTime } from '@/lib/format';
import type { ApiObject, SubmissionDetail } from './model';

export const verdictColor = (result?: string | null) => result === 'AC' ? 'var(--color-success)' : 'var(--color-danger)';
export const Verdict = ({ result }: { result?: string | null }) => <span className={`vb vb-${result || 'WA'}`}>{result || 'Pending'}</span>;

const muted = { color: 'var(--color-text-muted)' };
const mono = { fontFamily: 'monospace' };

function Frame({ id, title, subtitle, icon, width, onClose, children }: {
  id: number; title: string; subtitle: string; icon: string; width: number; onClose: () => void; children: ReactNode;
}) {
  return (
    <Modal label={title} onClose={onClose} style={{ maxWidth: width, width: '95%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}>
      <div className="modal-hdr" style={{ padding: '.9rem 1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
          <div style={{ background: 'color-mix(in srgb, var(--color-primary) 15%, transparent)', color: 'var(--color-primary)', padding: '.45rem', borderRadius: 8, display: 'flex' }}><Icon name={icon} /></div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>{title}</h3>
            <div style={{ ...muted, fontSize: '.78rem', marginTop: '.2rem' }}>{subtitle}</div>
          </div>
        </div>
        <button type="button" className="modal-x" aria-label="Đóng" onClick={onClose} style={{ ...muted, fontSize: '1.5rem', lineHeight: 1, background: 'none', border: 'none', cursor: 'pointer' }}>×</button>
      </div>
      <div className="modal-bdy" style={{ flex: 1, overflowY: 'auto', padding: '1.1rem 1.25rem' }}>{children}</div>
      <div style={{ padding: '.75rem 1.25rem', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <a href={`/submissions/${id}`} target="_blank" rel="noopener" style={{ color: 'var(--color-primary)', fontSize: '.84rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '.35rem' }}>
          Mở trang bài nộp chi tiết <Icon name="external-link" />
        </a>
        <button type="button" className="btn btn-secondary" onClick={onClose} style={{ padding: '.45rem 1.1rem', fontSize: '.84rem' }}>Đóng</button>
      </div>
    </Modal>
  );
}

const useSubmission = (id: number) => {
  const { data, error } = useApi<ApiObject<SubmissionDetail>>(`/api/v2/submission/${id}`);
  return { submission: data?.data.object, error };
};

export function SourceModal({ id, onClose }: { id: number; onClose: () => void }) {
  const { submission: s, error } = useSubmission(id);
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard.writeText(s?.source || '').then(() => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, reason => console.warn('Copy failed:', reason));
  return (
    <Frame id={id} icon="code" width={820} onClose={onClose}
      title={`Mã nguồn bài nộp #${id}${s ? ` (${s.language})` : ''}`}
      subtitle={s ? `Bài tập: ${s.problem} • Thí sinh: ${s.user} • Nộp lúc: ${formatDate(s.date)}` : error?.message || 'Đang tải mã nguồn từ máy chủ...'}>
      {s && (
        <div style={{ ...muted, display: 'flex', gap: '.6rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1rem', padding: '.6rem .85rem', borderRadius: 8, border: '1px solid var(--color-border)', fontSize: '.82rem' }}>
          <Verdict result={s.result} />
          <span style={{ color: verdictColor(s.result), fontWeight: 700 }}>{s.points ?? 0} điểm</span>
          <span>Thời gian: <strong style={{ color: 'var(--color-warning)' }}>{formatTime(s.time)}</strong></span>
          <span>Bộ nhớ: <strong style={{ color: 'var(--color-accent)' }}>{formatMemory(s.memory)}</strong></span>
        </div>
      )}
      <div style={{ position: 'relative' }}>
        {s?.source && (
          <button type="button" onClick={copy} className="copy-btn" style={{ position: 'absolute', top: '.75rem', right: '.75rem', zIndex: 2 }}>
            <Icon name="copy" /> {copied ? '✓ Đã chép!' : 'Sao chép mã'}
          </button>
        )}
        <pre style={{ background: 'var(--color-bg)', color: 'var(--color-text)', padding: '1.1rem 1.2rem', borderRadius: 10, border: '1px solid var(--color-border-subtle)', fontFamily: "'Fira Code',Consolas,monospace", fontSize: '.85rem', lineHeight: 1.6, overflowX: 'auto', margin: 0, maxHeight: '55vh', tabSize: 4, whiteSpace: 'pre' }}>
          {error ? '// Không tải được mã nguồn bài nộp.' : !s ? '// Đang tải mã nguồn...' : s.source || '// Bài nộp không có mã nguồn hoặc mã nguồn rỗng.'}
        </pre>
      </div>
    </Frame>
  );
}

function Card({ label, children, style }: { label: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ border: '1px solid var(--color-border)', borderRadius: 8, padding: '.75rem', textAlign: 'center' }}>
      <div style={{ ...muted, fontSize: '.75rem', marginBottom: '.3rem' }}>{label}</div>
      <div style={{ fontSize: '1.05rem', fontWeight: 700, ...style }}>{children}</div>
    </div>
  );
}

const score = (value?: number | null) => value != null ? Number(value).toFixed(1) : '—';

export function ResultModal({ id, onClose }: { id: number; onClose: () => void }) {
  const { submission: s, error } = useSubmission(id);
  const cases = [...(s?.test_cases || [])].sort((a, b) => a.case - b.case);
  const message = error ? error.message : !s ? 'Đang tải danh sách test cases...' : !cases.length ? 'Không có dữ liệu test cases chi tiết cho bài nộp này.' : '';
  return (
    <Frame id={id} icon="chart" width={880} onClose={onClose} title={`Chi tiết kết quả bài nộp #${id}`}
      subtitle={s ? `Bài tập: ${s.problem} • Thí sinh: ${s.user} • Ngôn ngữ: ${s.language} • Nộp lúc: ${formatDate(s.date)}` : error?.message || 'Đang tải dữ liệu từ máy chủ...'}>
      {s && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '.75rem', marginBottom: '1.25rem' }}>
          <Card label="Phán quyết"><Verdict result={s.result} /></Card>
          <Card label="Điểm số" style={{ color: verdictColor(s.result) }}>{`${s.points ?? 0}đ`}</Card>
          <Card label="Thời gian" style={{ ...mono, color: 'var(--color-warning)' }}>{formatTime(s.time)}</Card>
          <Card label="Bộ nhớ" style={{ ...mono, color: 'var(--color-accent)' }}>{formatMemory(s.memory)}</Card>
          <Card label="Ngôn ngữ" style={{ ...mono, color: 'var(--color-primary)' }}>{s.language}</Card>
        </div>
      )}
      {s?.result !== 'AC' && s?.error?.trim() && (
        <div style={{ marginBottom: '1.25rem', background: 'rgba(239,68,68,.1)', border: '1px solid #ef444455', borderRadius: 8, padding: '1rem' }}>
          <div style={{ fontWeight: 700, color: 'var(--color-danger)', fontSize: '.85rem', marginBottom: '.4rem' }}><Icon name="cross" /> Thông báo lỗi từ hệ thống biên dịch/chạy:</div>
          <pre style={{ margin: 0, fontFamily: "'Fira Code',monospace", fontSize: '.8rem', color: 'var(--color-danger)', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{s.error}</pre>
        </div>
      )}
      <h4 style={{ margin: '0 0 .6rem', fontSize: '.9rem', fontWeight: 700, color: 'var(--color-text)' }}><Icon name="list-check" /> {`Chi tiết từng test case (${cases.length} test)`}</h4>
      <div style={{ overflowX: 'auto', border: '1px solid var(--color-border)', borderRadius: 8 }}>
        <table className="sub-table" style={{ margin: 0 }}>
          <thead><tr><th style={{ width: 70, textAlign: 'center' }}>Test #</th><th>Phán quyết</th><th>Điểm số</th><th>Thời gian</th><th>Bộ nhớ</th><th>Phản hồi / Ghi chú</th></tr></thead>
          <tbody>
            {message && <tr><td colSpan={6} style={{ ...muted, textAlign: 'center', padding: '2rem' }}>{message}</td></tr>}
            {cases.map(test => (
              <tr key={test.case}>
                <td style={{ ...muted, ...mono, textAlign: 'center', fontWeight: 700 }}>#{test.case}</td>
                <td><Verdict result={test.status} /></td>
                <td style={{ fontWeight: 600, color: verdictColor(test.status) }}>{score(test.points)} / {score(test.total_points)}</td>
                <td style={mono}>{formatTime(test.time)}</td>
                <td style={mono}>{formatTestMemory(test.memory)}</td>
                <td style={{ ...muted, fontSize: '.82rem' }}>{test.feedback || (test.status === 'AC' ? 'Chấp nhận (Đúng kết quả)' : test.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}

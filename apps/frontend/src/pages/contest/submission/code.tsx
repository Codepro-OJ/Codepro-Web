import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { contestCss, contestUrl } from '@/features/contest/model';
import { useApi } from '@/lib/api';
import { query } from '@/lib/format';
import { usePageTitle, type PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Xem Mã Nguồn | CodeProOJ',
  css: contestCss({ table: false, after: ['pages/contest-submission-code'] }),
};

/** /api/v1/submissions/<id>/ (backend/submissions/services/result.py). source_code is null unless the viewer is the author or staff. */
interface SubmissionSource {
  problem: { code: string; name: string };
  user: { username: string };
  language: { name: string };
  verdict: string;
  created_at: string;
  source_code: string | null;
}

const VERDICTS: Record<string, [string, string, string]> = {
  AC: ['Accepted', 'var(--color-success)', '#14532d33'],
  WA: ['Wrong Answer', 'var(--color-danger)', '#7f1d1d33'],
  TLE: ['Time Limit', 'var(--color-warning)', '#78350f33'],
  MLE: ['Memory Limit', 'var(--color-accent)', '#4c1d9533'],
  RTE: ['Runtime Error', 'var(--color-warning)', '#7c2d1233'],
  CE: ['Compile Error', 'var(--color-text-muted)', '#0f172a'],
  QUEUED: ['Đang chấm...', 'var(--color-info)', '#0c4a6e33'],
  PENDING: ['Đang chấm...', 'var(--color-info)', '#0c4a6e33'],
};

function Denied({ children }: { children: string }) {
  return (
    <div className="access-denied" role="alert">
      <div className="icon"><Icon name="lock" /></div>
      <h2>Không thể xem mã nguồn</h2>
      <p>{children}</p>
    </div>
  );
}

export default function ContestSubmissionCode() {
  const [id] = useState(() => query('id') || query('submission'));
  const [contestKey] = useState(() => query('contest'));
  const [copied, setCopied] = useState(false);
  const { data: s, error, loading } = useApi<SubmissionSource>(id ? `/api/v1/submissions/${encodeURIComponent(id)}/` : null);
  usePageTitle(id ? `Mã nguồn #${id} | CodeProOJ` : meta.title);
  const resultUrl = contestKey ? contestUrl(contestKey, `/submissions/${id}`) : `/submissions/${id}`;
  const code = s?.source_code ?? null;
  const lines = code?.split('\n') || [];
  const [verdictText, color, background] = VERDICTS[s?.verdict || ''] || [s?.verdict || '—', 'var(--color-text-muted)', '#1e293b'];

  const copy = () => {
    if (!code) return;
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }, reason => console.warn('Copy failed:', reason));
  };

  let denied = '';
  if (!id) denied = 'Không tìm thấy mã bài nộp trong URL.';
  else if (error) denied = error.status === 401 || error.status === 403 ? 'Bạn chưa đăng nhập hoặc không có quyền xem mã nguồn của bài nộp này.' : `Lỗi tải dữ liệu: ${error.message}`;
  else if (s && code === null) denied = 'Mã nguồn không khả dụng. Chỉ thí sinh nộp bài và ban tổ chức mới xem được mã nguồn này.';

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <a href={resultUrl} style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>← Quay lại kết quả bài nộp</a>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="button" className={`copy-btn${copied ? ' copied' : ''}`} disabled={!code} onClick={copy}>{copied ? '✓ Đã sao chép!' : 'Sao chép mã nguồn'}</button>
            <a href={resultUrl} className="copy-btn" style={{ textDecoration: 'none' }}>Xem kết quả</a>
          </div>
        </div>

        <div className="contest-hero-card" style={{ padding: '1.25rem 1.75rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>Mã nguồn bài nộp</div>
              <h1 style={{ fontSize: '1.4rem', color: 'var(--color-text)', fontWeight: 800, marginTop: '0.2rem' }}>{`Submission #${id || '------'}`}</h1>
            </div>
            {s && <span className="verdict-badge" style={{ background, color, border: '1px solid currentColor' }}>{verdictText}</span>}
          </div>
        </div>

        <div className="info-grid">
          <div className="info-cell"><div className="label">Thí sinh</div><div className="value" translate="no">{s?.user.username || '--'}</div></div>
          <div className="info-cell"><div className="label">Ngôn ngữ</div><div className="value">{s?.language.name || '--'}</div></div>
          <div className="info-cell"><div className="label">Bài</div><div className="value" translate="no">{s ? `${s.problem.code} – ${s.problem.name}` : '--'}</div></div>
          <div className="info-cell"><div className="label">Thời gian nộp</div><div className="value">{s?.created_at || '--'}</div></div>
        </div>

        {denied ? <Denied>{denied}</Denied> : (
          <div className="code-viewer-wrap" data-theme="dark">
            <div className="code-viewer-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="lang-badge">{s?.language.name || 'Code'}</span>
                {code !== null && <span className="meta-info">{`${lines.length} dòng`}</span>}
              </div>
              {code !== null && <span className="meta-info">{`${code.length.toLocaleString()} ký tự`}</span>}
            </div>
            <div style={{ overflowX: 'auto', maxHeight: '72vh', overflowY: 'auto' }}>
              <table className="code-table">
                <tbody translate="no">
                  {loading || code === null
                    ? <tr><td className="line-num">⋯</td><td className="line-code" style={{ color: 'var(--color-text-muted)' }}>Đang tải mã nguồn...</td></tr>
                    : lines.map((line, index) => <tr key={index}><td className="line-num">{index + 1}</td><td className="line-code">{line || ' '}</td></tr>)}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

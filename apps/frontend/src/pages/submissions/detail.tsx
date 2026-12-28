import { useEffect, useState } from 'react';
import { Footer } from '@/components/Footer';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { pointsOf, type ApiObject, type Problem, type SubmissionDetail, type TestCase } from '@/features/problem/model';
import { isPending } from '@/features/submissions/model';
import { api, useApi } from '@/lib/api';
import { formatMemory, formatPoints, formatTestMemory, formatTime, query } from '@/lib/format';
import { t } from '@/lib/i18n';
import { usePageTitle, type PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Chi tiết bài nộp | CodeProOJ',
  aliases: ['submission/submission'],
  bodyClass: 'page-wrapper',
  css: [
    '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
    '/frontend/css/global/common.css', '/frontend/css/global/icons.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/footer.css', '/frontend/css/components/card.css', '/frontend/css/components/table.css',
    '/frontend/css/responsive/mobile.css', '/frontend/css/submissions/detail.css', '/frontend/css/global/theme.css',
    '/frontend/css/global/site-refresh.css',
  ],
};

type Detail = SubmissionDetail & { status?: string };

const HERO: Record<string, [string, string, string]> = {
  AC: ['ac', '✔ CHẤP NHẬN (ACCEPTED)', 'Lời giải hoàn toàn chính xác và đã vượt qua tất cả các bộ dữ liệu test.'],
  WA: ['wa', '✖ KẾT QUẢ SAI (WRONG ANSWER)', 'Kết quả đầu ra không khớp với đáp án chuẩn tại một số bộ test.'],
  TLE: ['tle', '⏱ QUÁ THỜI GIAN (TIME LIMIT EXCEEDED)', 'Thuật toán vượt quá giới hạn thời gian cho phép của bài toán.'],
  MLE: ['mle', 'QUÁ BỘ NHỚ (MEMORY LIMIT EXCEEDED)', 'Chương trình sử dụng vượt quá dung lượng bộ nhớ RAM cho phép.'],
  RTE: ['rte', 'LỖI THỰC THI (RUNTIME ERROR)', 'Chương trình kết thúc bất thường (Segmentation fault, chia cho 0, exception).'],
  CE: ['ce', 'LỖI BIÊN DỊCH (COMPILATION ERROR)', 'Mã nguồn không thể biên dịch thành công. Vui lòng xem log chi tiết bên dưới.'],
};
const JUDGING: [string, string, string] = ['judging', '⏳ ĐANG CHẤM BÀI...', 'Hệ thống Sandbox đang thực thi mã nguồn qua các bộ test...'];
const TEST_BADGE: Record<string, [string, string]> = { WA: ['wa', '✖'], TLE: ['tle', '⏱'], MLE: ['mle', '💾'], RTE: ['rte', '💥'], CE: ['ce', '🔧'] };

function Hero({ kind, title, subtitle }: { kind: string; title: string; subtitle: string }) {
  return (
    <div className={`verdict-hero-card verdict-hero-${kind}`} role="status">
      <div className="verdict-title">{title}</div>
      <div className="verdict-subtitle">{subtitle}</div>
    </div>
  );
}

function TestRow({ test, index }: { test: TestCase; index: number }) {
  const status = (test.status || 'AC').toUpperCase();
  const [badge, icon] = TEST_BADGE[status] || ['ac', '✔'];
  const time = test.time == null ? '--' : test.time < 1 ? `${Math.round(test.time * 1000)} ms` : `${test.time.toFixed(2)} s`;
  return (
    <tr>
      <td style={{ fontWeight: 700, fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>#{test.case || index + 1}</td>
      <td><span className={`tc-badge ${badge}`}>{`${icon} ${status}`}</span></td>
      <td style={{ fontFamily: 'monospace', color: 'var(--color-warning)' }}>{time}</td>
      <td style={{ fontFamily: 'monospace', color: 'var(--color-accent)' }}>{formatTestMemory(test.memory)}</td>
      <td style={{ fontWeight: 700, color: status === 'AC' ? 'var(--color-success)' : 'var(--color-text-muted)', fontFamily: 'monospace' }}>{`${formatPoints(test.points)} / ${formatPoints(test.total_points)}`}</td>
      <td style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)' }}>{test.feedback || (status === 'AC' ? 'Correct answer' : status)}</td>
    </tr>
  );
}

/** Served at /submissions/{id} (gateway redirects to ?id=). Polls every 1.2 s while the judge is working. */
export default function SubmissionDetailPage() {
  const [id] = useState(() => parseInt(location.pathname.match(/\/submissions?\/(\d+)/)?.[1] || query('id'), 10) || 0);
  const { data, error, reload } = useApi<ApiObject<Detail>>(id ? `/api/v2/submission/${id}` : null, ['submissions']);
  const sub = data?.data.object;
  const code = (sub?.problem || '').trim().toUpperCase();
  const { data: problemData } = useApi<ApiObject<Problem>>(code ? `/api/v2/problem/${encodeURIComponent(code)}` : null);
  const problem = problemData?.data.object;
  const [rejudging, setRejudging] = useState(false);
  const [copied, setCopied] = useState(false);

  const pending = Boolean(sub && isPending(sub.result, sub.status));
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => void reload(), 1200);
    return () => clearTimeout(timer);
  }, [pending, data, reload]);

  usePageTitle(sub ? `Bài nộp #${sub.id} [${code}] | CodeProOJ` : meta.title);

  const rejudge = async () => {
    setRejudging(true);
    try {
      await api(`/api/v2/rejudge/${id}`, { method: 'POST', body: {} });
      await reload();
    } catch (reason) {
      alert(t(`Lỗi chấm lại: ${(reason as Error).message}`));
    } finally {
      setRejudging(false);
    }
  };
  const copy = () => navigator.clipboard.writeText(sub?.source || '').then(() => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, () => alert(t('Không sao chép được mã nguồn.')));

  const problemHref = `/problem?code=${encodeURIComponent(code)}`;
  const problemTitle = sub ? `[${code}] ${problem?.name || code}` : 'Đang tải bài tập...';
  const maxPoints = problem ? pointsOf(problem) : 100;
  const points = sub?.points ?? 0;
  const tests = sub?.test_cases || [];
  const passed = tests.filter(test => (test.status || '').toUpperCase() === 'AC').length;
  const [kind, heroTitle, heroSubtitle] = !id ? ['wa', '⚠️ Thiếu mã bài nộp', 'Vui lòng cung cấp mã bài nộp hợp lệ trên URL (ví dụ: /submissions/61 hoặc ?id=61).']
    : error ? ['wa', error.status === 404 ? '⚠️ Không tìm thấy bài nộp' : '⚠️ Không tải được bài nộp', error.status === 404 ? `Mã bài nộp #${id} không tồn tại trên hệ thống hoặc đã bị xóa.` : error.message]
      : !sub || pending ? JUDGING
        : HERO[sub.result || ''] || ['wa', sub.result || 'KẾT QUẢ ĐÃ CHẤM', 'Chi tiết bài nộp đã được cập nhật từ máy chấm.'];

  return (
    <>
      <Navbar />
      <main className="detail-container">
        <nav className="breadcrumb-bar" aria-label="Đường dẫn">
          <a href="/"><Icon name="home" /> Trang chủ</a>
          <span className="sep">/</span>
          <a href="/frontend/html/problem/index.html">Bài tập</a>
          <span className="sep">/</span>
          <a href={sub ? problemHref : undefined} translate="no">{problemTitle}</a>
          <span className="sep">/</span>
          <span style={{ color: 'var(--color-text)', fontWeight: 600 }}>{`Bài nộp #${id || '--'}`}</span>
        </nav>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--color-text)', margin: 0, display: 'flex', alignItems: 'center', gap: '.6rem', letterSpacing: '-0.02em' }}>
              <Icon name="document" /> {`Bài Nộp #${sub?.id ?? '--'}`}
            </h1>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem', marginTop: 6 }}>
              Bài toán: <a href={sub ? problemHref : undefined} style={{ color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none' }} translate="no">{sub ? problemTitle : '--'}</a> •{' '}
              Thí sinh: <strong style={{ color: 'var(--color-text)' }} translate="no">{sub?.user || '--'}</strong>
            </div>
          </div>
          {sub && (
            <div className="submission-actions-bar" style={{ marginBottom: 0 }}>
              <button type="button" className="btn-action btn-action-secondary" onClick={rejudge} disabled={rejudging || pending}>
                <Icon name="refresh" /> {rejudging ? 'Đang yêu cầu chấm lại...' : 'Chấm lại'}
              </button>
              <a href={`/submit?code=${encodeURIComponent(code)}`} className="btn-action btn-action-primary"><Icon name="rocket" /> Nộp lại bài này</a>
              <a href={problemHref} className="btn-action btn-action-secondary"><Icon name="code" /> Xem đề bài</a>
            </div>
          )}
        </div>

        <Hero kind={kind} title={heroTitle} subtitle={heroSubtitle} />

        <div className="sub-stats-grid">
          <div className="sub-stat-box">
            <div className="sub-stat-label">Điểm số</div>
            <div className="sub-stat-val" style={{ color: !sub ? 'var(--color-success)' : points >= maxPoints ? 'var(--color-success)' : points > 0 ? 'var(--color-warning)' : 'var(--color-danger)' }}>{sub ? `${formatPoints(points)} / ${formatPoints(maxPoints)}` : '--'}</div>
          </div>
          <div className="sub-stat-box">
            <div className="sub-stat-label">Thời gian chạy</div>
            <div className="sub-stat-val" style={{ color: 'var(--color-warning)' }}>{sub ? formatTime(sub.time ?? 0) : '-- ms'}</div>
          </div>
          <div className="sub-stat-box">
            <div className="sub-stat-label">Bộ nhớ sử dụng</div>
            <div className="sub-stat-val" style={{ color: 'var(--color-accent)' }}>{sub ? formatMemory(sub.memory ?? 0) : '-- MB'}</div>
          </div>
          <div className="sub-stat-box">
            <div className="sub-stat-label">Ngôn ngữ</div>
            <div className="sub-stat-val" style={{ color: 'var(--color-primary)', fontSize: '1.05rem', paddingTop: 4 }}>{sub?.language || '--'}</div>
          </div>
          <div className="sub-stat-box">
            <div className="sub-stat-label">Thời điểm nộp</div>
            <div className="sub-stat-val" style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', paddingTop: 6, fontWeight: 600 }}>
              {sub?.date ? new Date(sub.date).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }) : '--'}
            </div>
          </div>
        </div>

        {sub?.error?.trim() && <pre className="compiler-box" style={{ display: 'block' }}>{`[Compiler Output / Warning]\n${sub.error.trim()}`}</pre>}

        <div className="detail-card" style={{ marginBottom: '1.5rem' }}>
          <div className="section-header">
            <h3 className="section-title" style={{ display: 'flex', alignItems: 'center' }}>
              <Icon name="list" /> Chi tiết từng bộ test
              <span style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: 9999, background: 'rgba(255,255,255,0.08)', marginLeft: 8, fontWeight: 600,
                color: tests.length ? (passed === tests.length ? 'var(--color-success)' : 'var(--color-warning)') : 'var(--color-text-muted)' }}>
                {tests.length ? `${passed} / ${tests.length} Passed` : !sub ? '--' : pending ? 'Đang chấm...' : '0 test'}
              </span>
            </h3>
            <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>Dữ liệu test ẩn được bảo mật tự động</span>
          </div>
          <div className="table-responsive">
            <table className="testcase-table">
              <thead>
                <tr>
                  <th style={{ width: 100 }}>Test #</th><th style={{ width: 180 }}>Trạng thái</th><th style={{ width: 130 }}>Thời gian</th>
                  <th style={{ width: 130 }}>Bộ nhớ</th><th style={{ width: 120 }}>Điểm số</th><th>Chi tiết / Phản hồi</th>
                </tr>
              </thead>
              <tbody>
                {tests.length ? tests.map((test, index) => <TestRow key={test.case ?? index} test={test} index={index} />) : (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--color-text-muted)' }}>
                    {!sub ? (error ? '—' : 'Đang nạp kết quả testcases...') : pending ? 'Đang xử lý các bộ test...' : 'Không có thông tin chi tiết từng testcase.'}
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="detail-card">
          <div className="code-viewer-header">
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Icon name="code" /> {`Mã nguồn đã nộp (${sub?.language || '--'})`}
            </span>
            <button type="button" className="btn-action btn-action-secondary" style={{ padding: '0.35rem 0.85rem', fontSize: '0.82rem' }} onClick={copy} disabled={!sub?.source?.trim()}>
              <Icon name={copied ? 'check' : 'document'} /> {copied ? 'Đã sao chép!' : 'Sao chép mã'}
            </button>
          </div>
          <pre className="code-pre" translate="no">{!sub ? '// Đang nạp mã nguồn...' : sub.source?.trim() ? sub.source : '// Không có dữ liệu mã nguồn đã nộp.'}</pre>
        </div>
      </main>
      <Footer />
    </>
  );
}

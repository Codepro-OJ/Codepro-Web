import { useRef, useState, type DragEvent, type ReactNode } from 'react';
import { CodeEditor, useCodeDraft } from '@/components/CodeEditor';
import { Footer } from '@/components/Footer';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { memoryMb, pointsOf, type ApiList, type ApiObject, type Problem, type Submission } from '@/features/problem/model';
import { api, useApi } from '@/lib/api';
import { getUsername, loginUrl } from '@/lib/auth';
import { formatDate, query } from '@/lib/format';
import { LANGUAGE_BY_EXTENSION, LANGUAGES } from '@/lib/languages';
import { usePageTitle, type PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Nộp bài trực tiếp | CodeProOJ',
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/components/editor.css', '/frontend/css/problem/submit.css', '/frontend/css/pages/problem-submit.css',
    '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

const MAX_SOURCE_BYTES = 64 * 1024;
type Feedback = { type: 'success' | 'error' | 'info'; text: string } | null;

function Spec({ label, children, color = 'var(--color-text)' }: { label: string; children: ReactNode; color?: string }) {
  return <div className="spec-item"><span className="spec-label">{label}</span><span className="spec-val" style={{ color }}>{children}</span></div>;
}

export default function SubmitPage() {
  const [code] = useState(() => query('code') || query('problem') || 'APLUS');
  const [contest] = useState(() => query('contest'));
  const [username] = useState(getUsername);
  const draft = useCodeDraft(code);
  const [method, setMethod] = useState<'editor' | 'upload'>('editor');
  const [dragging, setDragging] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [sending, setSending] = useState(false);
  const busy = useRef(false);

  const path = encodeURIComponent(code);
  const problem = useApi<ApiObject<Problem>>(`/api/v2/problem/${path}`).data?.data.object;
  const mine = useApi<ApiList<Submission>>(username ? `/api/v2/submissions?problem=${path}&user=${encodeURIComponent(username)}` : null).data?.data.objects || [];
  usePageTitle(problem ? `Nộp bài cho: ${problem.name} | CodeProOJ` : meta.title);
  const latest = mine.reduce<Submission | undefined>((last, item) => !last || item.id > last.id ? item : last, undefined);

  const submit = async () => {
    if (busy.current) return;
    if (!draft.code.trim()) return setFeedback({ type: 'error', text: 'Mã nguồn không được để trống! Hãy viết hoặc dán mã vào trình soạn thảo.' });
    if (!username) {
      setFeedback({ type: 'error', text: 'Vui lòng đăng nhập trước khi nộp bài.' });
      setTimeout(() => { location.href = loginUrl(); }, 1000);
      return;
    }
    busy.current = true;
    setSending(true);
    setFeedback({ type: 'info', text: 'Đang nộp bài lên hệ thống máy chấm...' });
    try {
      const body = await api('/api/v2/submit', {
        method: 'POST', body: { problem: code, language: draft.language, source: draft.code.trim(), ...(contest ? { contest } : {}) },
      });
      const id = body?.data?.submission_id;
      if (!id) throw new Error('Máy chủ không trả về mã bài nộp.');
      setFeedback({ type: 'success', text: `Nộp bài thành công! Mã bài nộp: #${id}. Đang chuyển sang trang kết quả...` });
      location.href = contest ? `/contests/${encodeURIComponent(contest)}/submissions/${id}` : `/submissions/${id}`;
    } catch (error) {
      setFeedback({ type: 'error', text: `Lỗi nộp bài: ${(error as Error).message}` });
      busy.current = false;
      setSending(false);
    }
  };

  const loadFile = async (file?: File) => {
    if (!file) return;
    if (file.size > MAX_SOURCE_BYTES) return setFeedback({ type: 'error', text: 'Tệp vượt quá 64 KB.' });
    const language = LANGUAGE_BY_EXTENSION[file.name.split('.').pop()!.toLowerCase()];
    const source = await file.text();
    if (language) draft.setLanguage(language);
    draft.setCode(source);
    setMethod('editor');
    setFeedback({ type: 'success', text: `Đã tải tệp "${file.name}" (${(file.size / 1024).toFixed(1)} KB) thành công vào IDE!` });
  };
  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    void loadFile(event.dataTransfer.files[0]);
  };

  return (
    <>
      <Navbar />
      <main className="submit-wide-container" style={{ paddingTop: '1.5rem', paddingBottom: '3.5rem' }}>
        <div className="breadcrumb-row">
          <a href="/">Trang chủ</a><span className="sep">/</span><a href="/problems">Bài tập</a><span className="sep">/</span>
          <a href={`/problems/${path}`}>{problem?.name || code}</a><span className="sep">/</span>
          <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>Nộp bài</span>
        </div>
        <div className="problem-header-bar">
          <div className="prob-title-row">
            <h1 className="prob-title-main"><span>{problem?.name || 'Nộp bài giải'}</span> <span className="prob-code-badge" translate="no">{code}</span></h1>
          </div>
          <nav className="tmath-tabs" aria-label="Bài tập">
            <a href={`/problems/${path}`} className="tmath-tab-link"><Icon name="document" /> Chi tiết</a>
            <a href={`/problem/${path}/submit`} className="tmath-tab-link active" aria-current="page"><Icon name="rocket" /> Nộp bài</a>
            <a href={`/submissions?problem=${path}`} className="tmath-tab-link"><Icon name="document" /> Bài nộp</a>
            <a href={`/ranking?problem=${path}`} className="tmath-tab-link"><Icon name="trophy" /> Bảng xếp hạng</a>
          </nav>
        </div>
        {feedback && (
          <div role={feedback.type === 'error' ? 'alert' : 'status'} className={`feedback-banner ${feedback.type}`} style={{ display: 'flex' }}>
            <span>{feedback.text}</span>
          </div>
        )}
        <div className="tmath-submit-layout">
          <div className="submit-panel-card">
            <div className="submit-panel-header"><h2><Icon name="rocket" /> Nộp bài</h2></div>
            <div className="submit-panel-body">
              <form onSubmit={event => { event.preventDefault(); void submit(); }}>
                <div className="field-row">
                  <div className="form-field">
                    <label className="form-label" htmlFor="problemCode">Mã bài tập:</label>
                    <input id="problemCode" type="text" className="input-control" readOnly value={code} style={{ color: 'var(--color-primary)', fontWeight: 700 }} />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="selectLanguage">Ngôn ngữ lập trình:</label>
                    <select id="selectLanguage" className="input-control" value={draft.language} onChange={event => draft.setLanguage(event.target.value)}>
                      {Object.entries(LANGUAGES).map(([key, language]) => <option key={key} value={key}>{language.label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="method-switch-bar">
                  <div className="method-pills">
                    <button type="button" className={`method-btn${method === 'editor' ? ' active' : ''}`} onClick={() => setMethod('editor')}>Trình soạn thảo mã</button>
                    <button type="button" className={`method-btn${method === 'upload' ? ' active' : ''}`} onClick={() => setMethod('upload')}>Tải tệp lên</button>
                  </div>
                </div>
                <div style={{ display: method === 'editor' ? 'block' : 'none' }}><CodeEditor {...draft} onSubmit={submit} /></div>
                {method === 'upload' && (
                  <label className={`upload-dropzone${dragging ? ' dragover' : ''}`} style={{ display: 'flex' }} onDrop={onDrop}
                    onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}>
                    <span className="upload-icon">📂</span>
                    <span style={{ fontWeight: 700, color: 'var(--color-text)', marginBottom: '0.35rem' }}>Nhấn để chọn tệp hoặc kéo thả mã nguồn vào đây</span>
                    <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>Hỗ trợ: .cpp, .c, .py, .java, .rs, .go, .pas (Tối đa 64 KB)</span>
                    <input type="file" accept=".cpp,.cc,.cxx,.c,.py,.java,.rs,.go,.pas,.txt" onChange={event => void loadFile(event.target.files?.[0])} />
                  </label>
                )}
                <div className="custom-test-card">
                  <button type="button" className="custom-test-header" aria-expanded={showCustom} style={{ width: '100%' }} onClick={() => setShowCustom(!showCustom)}>
                    <span>Chạy thử với dữ liệu tùy chỉnh</span><span>{showCustom ? '▲' : '▼'}</span>
                  </button>
                  {showCustom && <div className="custom-test-body" style={{ display: 'block' }}><p>Chạy thử với đầu vào tùy chỉnh chưa được hỗ trợ. Nút nộp bài bên dưới sẽ chấm mã nguồn bằng bộ testcase của đề.</p></div>}
                </div>
                <div className="submit-action-row">
                  <button type="submit" className="btn-tmath-submit" disabled={sending}>
                    {sending ? <><span className="btn-spin" /> Đang gửi máy chấm...</> : 'Nộp bài'}
                  </button>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Nhấn <kbd>Ctrl + Enter</kbd> để nộp nhanh</div>
                </div>
              </form>
            </div>
          </div>
          <aside>
            <div className="sidebar-specs-card">
              <div className="specs-hdr"><Icon name="bolt" /> Thông số kỹ thuật bài toán</div>
              <div className="specs-bdy">
                <Spec label="Thời gian chạy:" color="var(--color-warning)">{`${problem?.time_limit || 1}s`}</Spec>
                <Spec label="Bộ nhớ tối đa:" color="var(--color-accent)">{`${memoryMb(problem)} MB`}</Spec>
                <Spec label="Thang điểm:" color="var(--color-success)">{`${problem ? pointsOf(problem) : 100} điểm`}</Spec>
                <Spec label="Kiểu vào/ra:" color="var(--color-primary)">Standard I/O</Spec>
                <Spec label="Kích thước code:">{'< 64 KB'}</Spec>
              </div>
            </div>
            <div className="sidebar-specs-card">
              <div className="specs-hdr"><Icon name="document" /> Bài làm của bạn</div>
              <div className="specs-bdy">
                <Spec label="Kết quả cao nhất:">{mine.some(item => item.result === 'AC') ? 'Accepted' : mine.length ? 'Chưa AC' : 'Chưa nộp'}</Spec>
                <Spec label="Lần nộp gần nhất:">{formatDate(latest?.date)}</Spec>
                <a href={`/submissions/my?problem=${path}`} className="btn-view-history" style={{ marginTop: '0.6rem' }}><Icon name="clock" size={14} /><span>Xem lịch sử bài nộp của bạn</span><span className="btn-arrow">→</span></a>
              </div>
            </div>
            <div className="sidebar-specs-card">
              <div className="specs-hdr"><Icon name="sparkles" /> MẸO &amp; QUY ĐỊNH NỘP BÀI</div>
              <div className="specs-bdy" style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
                <div>• <strong>Nhập/Xuất chuẩn:</strong> Dùng <code>cin/cout</code> (C++) hoặc <code>sys.stdin</code> (Python). Không đọc/ghi file trừ khi đề bài yêu cầu.</div>
                <div style={{ marginTop: '0.4rem' }}>• <strong>Tối ưu C++:</strong> Thêm <code>ios_base::sync_with_stdio(0); cin.tie(0);</code> ở đầu hàm <code>main()</code> để tránh bị TLE do I/O chậm.</div>
                <div style={{ marginTop: '0.4rem' }}>• <strong>Giá trị trả về:</strong> Hàm <code>main()</code> phải trả về <code>return 0;</code> để tránh nhận lỗi RTE (Runtime Error).</div>
              </div>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}

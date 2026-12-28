import { useRef, useState } from 'react';
import { CodeEditor, useCodeDraft } from '@/components/CodeEditor';
import { Navbar } from '@/components/Navbar';
import { contestApi, contestCss, contestUrl, type ProblemDetail, type V1 } from '@/features/contest/model';
import { api, useApi } from '@/lib/api';
import { getUser, loginUrl } from '@/lib/auth';
import { query } from '@/lib/format';
import { LANGUAGES } from '@/lib/languages';
import { usePageTitle, type PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Nộp Bài Giải | CodeProOJ Contest Submit',
  css: contestCss({ before: ['components/editor'] }),
};

type Feedback = { type: 'error' | 'info' | 'success'; text: string } | null;
const FEEDBACK_STYLE = {
  error: { background: '#450a0a', color: '#fca5a5' },
  info: { background: 'rgba(59, 130, 246, 0.15)', color: 'var(--color-info)', border: '1px solid color-mix(in srgb, var(--color-primary) 30%, transparent)' },
  success: { background: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-success)' },
};

export default function ContestSubmit() {
  const [contestKey] = useState(() => query('contest'));
  const [problemId] = useState(() => query('problem') || 'A');
  // Same draft key as the old contest IDE, so drafts written before the switch are kept.
  const draft = useCodeDraft(`${contestKey}_${problemId}`);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [sending, setSending] = useState(false);
  const busy = useRef(false);
  const problemPath = contestUrl(contestKey, `/problems/${encodeURIComponent(problemId)}`);
  const d = useApi<V1<ProblemDetail>>(contestApi(contestKey, `/problems/${encodeURIComponent(problemId)}`)).data?.data;
  const p = d?.problem;
  usePageTitle(p ? `Nộp bài: ${p.letter} - ${p.name} | CodeProOJ Contest` : meta.title);

  const submit = async () => {
    if (busy.current) return;
    if (!draft.code.trim()) return setFeedback({ type: 'error', text: 'Vui lòng nhập mã nguồn trước khi nộp bài.' });
    if (!getUser()) {
      setFeedback({ type: 'error', text: 'Vui lòng đăng nhập trước khi nộp bài.' });
      setTimeout(() => location.assign(loginUrl()), 1000);
      return;
    }
    busy.current = true;
    setSending(true);
    setFeedback({ type: 'info', text: 'Đang gửi bài nộp vào hàng đợi máy chấm...' });
    try {
      const body = await api(contestApi(contestKey, `/problems/${encodeURIComponent(problemId)}/submit`), {
        method: 'POST', body: { language: draft.language, source_code: draft.code.trim() },
      });
      const id = body?.data?.submission_id;
      if (!id) throw new Error('Máy chủ không trả về mã bài nộp.');
      setFeedback({ type: 'success', text: `Nộp bài thành công! Đang chuyển tới trang kết quả bài nộp #${id}...` });
      location.assign(contestUrl(contestKey, `/submissions/${id}`));
    } catch (error) {
      setFeedback({ type: 'error', text: (error as Error).message });
      busy.current = false;
      setSending(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
        <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <a href={problemPath} style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>
            ← Quay lại đề bài: <span translate="no">{p ? `Bài ${p.letter} (${p.name})` : `Bài ${problemId}`}</span>
          </a>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }} translate="no">{d?.contest.name || contestKey}</span>
        </div>

        <div className="submit-editor-card">
          <form onSubmit={event => { event.preventDefault(); void submit(); }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <span className="badge" style={{ background: 'var(--color-card)', color: 'var(--color-primary)', fontSize: '0.85rem' }} translate="no">{`TASK ${p?.letter || problemId}`}</span>
                <h2 style={{ fontSize: '1.5rem', color: 'var(--color-text)', fontWeight: 800, marginTop: '0.25rem' }}>
                  Nộp bài: <span translate="no">{p ? `${p.letter} - ${p.name}` : problemId}</span>
                </h2>
              </div>
              <div>
                <label htmlFor="langSelect" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Ngôn ngữ lập trình</label>
                <select id="langSelect" className="btn btn-secondary" value={draft.language} onChange={event => draft.setLanguage(event.target.value)}
                  style={{ height: 42, fontWeight: 600, background: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}>
                  {Object.entries(LANGUAGES).map(([key, language]) => <option key={key} value={key}>{language.label}</option>)}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}><CodeEditor {...draft} onSubmit={submit} /></div>

            {feedback && (
              <div role={feedback.type === 'error' ? 'alert' : 'status'} style={{ padding: '0.75rem 1rem', borderRadius: 6, marginBottom: '1.25rem', fontSize: '0.9rem', textAlign: 'center', ...FEEDBACK_STYLE[feedback.type] }}>
                {feedback.text}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem' }}>
              <a href={problemPath} className="btn btn-secondary" style={{ padding: '0.75rem 1.5rem' }}>Hủy</a>
              <button type="submit" className="btn-contest-submit-cta" disabled={sending} style={{ padding: '0.85rem 2.5rem', fontSize: '1.05rem' }}>
                {sending ? 'Đang nộp...' : 'NỘP BÀI'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}

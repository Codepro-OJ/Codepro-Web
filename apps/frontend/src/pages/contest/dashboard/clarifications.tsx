import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { askClarification } from '@/features/contest/actions';
import { contestCss, type Clarification } from '@/features/contest/model';
import { SubHero } from '@/features/contest/SubHero';
import { useDashboard } from '@/features/contest/tables';
import { useApi } from '@/lib/api';
import { getUser } from '@/lib/auth';
import { formatDate, query } from '@/lib/format';
import { usePageTitle, type PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Giải Đáp Thắc Mắc | CodeProOJ',
  css: contestCss({ table: false, after: ['pages/contest-clarifications'] }),
};

type Toast = { text: string; color: string } | null;

function Item({ item, letters }: { item: Clarification; letters: Map<string, string> }) {
  const answered = Boolean(item.answer);
  const letter = item.problem_code && (letters.get(item.problem_code) || item.problem_code);
  return (
    <div className={`clarif-item ${answered ? 'answered' : 'pending'}`}>
      <div className="clarif-meta">
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {letter
            ? <span className="clarif-problem-tag" translate="no">{`Bài ${letter}`}</span>
            : <span className="clarif-problem-tag" style={{ background: '#33415533', color: 'var(--color-text-muted)' }}>Tổng quát</span>}
          <span>{formatDate(item.date)}</span>
        </div>
        <span className={`clarif-status ${answered ? 'answered' : 'pending'}`}>{answered ? '✓ Đã trả lời' : '⏳ Chờ trả lời'}</span>
      </div>
      <div className="clarif-question" style={{ whiteSpace: 'pre-wrap' }}>❓ <span translate="no">{item.question}</span></div>
      {answered && (
        <div className="clarif-answer">
          <div className="answer-label">Trả lời từ BTC</div>
          <span translate="no" style={{ whiteSpace: 'pre-wrap' }}>{item.answer}</span>
        </div>
      )}
    </div>
  );
}

export default function ContestClarifications() {
  const [contestKey] = useState(() => query('contest'));
  const [user] = useState(getUser);
  const dashboard = useDashboard(contestKey).data?.data;
  const { data, error, loading, reload } = useApi<{ data: { objects: Clarification[] } }>(`/api/v2/clarifications?contest=${encodeURIComponent(contestKey)}`);
  const [problem, setProblem] = useState('');
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  usePageTitle(`Giải đáp | ${dashboard?.contest.name || contestKey}`);

  useEffect(() => {
    const timer = setInterval(reload, 30000);
    return () => clearInterval(timer);
  }, [reload]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const problems = dashboard?.problems || [];
  const letters = new Map(problems.map(item => [item.code, item.letter]));
  const items = data?.data.objects || [];
  const shared = items.filter(item => item.is_public);
  const mine = items.filter(item => !item.is_public && item.user === user?.username);

  const submit = async () => {
    if (!question.trim()) return setToast({ text: 'Vui lòng nhập nội dung câu hỏi.', color: 'var(--color-danger)' });
    setSending(true);
    try {
      await askClarification(contestKey, question.trim(), problem);
      setQuestion('');
      setProblem('');
      setToast({ text: '✓ Câu hỏi đã được gửi! Ban tổ chức sẽ phản hồi sớm.', color: 'var(--color-success)' });
      void reload();
    } catch (sendError) {
      setToast({ text: `Gửi thất bại: ${(sendError as Error).message}`, color: 'var(--color-danger)' });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
        <SubHero contestKey={contestKey} backLabel="← Quay lại Bảng điều khiển" title="GIẢI ĐÁP THẮC MẮC" style={{ marginBottom: '1.5rem' }}>
          <div style={{ background: '#1e40af33', border: '1px solid var(--color-primary)', borderRadius: 6, padding: '0.4rem 1rem', color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 700 }} translate="no">
            {dashboard?.contest.name || contestKey}
          </div>
        </SubHero>

        {user && (
          <form className="clarif-form" onSubmit={event => { event.preventDefault(); void submit(); }}>
            <h3>Đặt câu hỏi cho Ban tổ chức</h3>
            <select aria-label="Bài tập" value={problem} onChange={event => setProblem(event.target.value)}>
              <option value="">-- Chọn bài (nếu liên quan đến bài cụ thể) --</option>
              {problems.map(item => <option key={item.code} value={item.code}>{`Bài ${item.letter} – ${item.name}`}</option>)}
            </select>
            <textarea aria-label="Câu hỏi" placeholder="Nhập câu hỏi của bạn..." rows={3} value={question} onChange={event => setQuestion(event.target.value)} />
            <button type="submit" className="clarif-submit-btn" disabled={sending}>{sending ? 'Đang gửi...' : 'Gửi câu hỏi'}</button>
          </form>
        )}

        {mine.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <div className="section-title">Câu hỏi của bạn</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>{mine.map(item => <Item key={item.id} item={item} letters={letters} />)}</div>
          </div>
        )}

        <div>
          <div className="section-title">Giải đáp công khai</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {error && <div className="empty-state" role="alert">{`Lỗi tải giải đáp: ${error.message}`}</div>}
            {!error && !shared.length && <div className="empty-state" role={loading ? 'status' : undefined}>{loading ? 'Đang tải...' : 'Chưa có giải đáp công khai nào.'}</div>}
            {shared.map(item => <Item key={item.id} item={item} letters={letters} />)}
          </div>
        </div>
      </main>
      {toast && <div className="toast show" role="status" style={{ borderColor: toast.color }}>{toast.text}</div>}
    </>
  );
}

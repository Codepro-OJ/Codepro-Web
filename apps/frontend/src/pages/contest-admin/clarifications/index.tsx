import { useState, type FormEvent } from 'react';
import { ContestAdminLayout } from '@/features/contest-admin/ContestAdminLayout';
import { CA_CSS, caApi, useAction, type Envelope } from '@/features/contest-admin/model';
import { CaModal, MessageRow } from '@/features/contest-admin/ui';
import { api, useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Hỏi Đáp & Clarification | Contest Admin', css: CA_CSS };

interface Clarification {
  id: number; user: string; problem_code: string; question: string; answer: string;
  is_answered: boolean; is_public: boolean;
}

function AnswerModal({ contestKey, item, onClose, onSaved }: { contestKey: string; item: Clarification; onClose: () => void; onSaved: () => void }) {
  const [answer, setAnswer] = useState(item.answer || '');
  const [isPublic, setIsPublic] = useState(item.is_public);
  const { busy, run } = useAction();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (await run('answer', () => api(caApi(contestKey, '/clarifications'), { method: 'POST', body: { id: item.id, answer: answer.trim(), is_public: isPublic } }))) {
      onClose();
      onSaved();
    }
  }

  return (
    <CaModal title="Trả Lời Thắc Mắc" onClose={onClose}>
      <form onSubmit={submit}>
        <div style={{ background: 'var(--color-bg)', padding: '.75rem 1rem', border: '1px solid var(--color-border-subtle)', borderRadius: 8, marginBottom: '1rem' }}>
          <div style={{ fontSize: '.74rem', color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Nội dung câu hỏi:</div>
          <div style={{ color: 'var(--color-text)', fontSize: '.88rem', marginTop: 4, whiteSpace: 'pre-wrap' }} translate="no">{item.question}</div>
        </div>
        <div className="ca-form-group">
          <label className="ca-form-label" htmlFor="ans_answer_content">Câu trả lời chính thức *</label>
          <textarea id="ans_answer_content" required className="ca-textarea" rows={4} placeholder="Nhập câu trả lời (Ví dụ: Đọc kỹ đề bài, Yes/No, hoặc đính chính đề)..." value={answer} onChange={e => setAnswer(e.target.value)} />
        </div>
        <div className="ca-form-group">
          <label style={{ display: 'flex', alignItems: 'center', gap: '.6rem', cursor: 'pointer' }}>
            <input type="checkbox" style={{ width: 16, height: 16 }} checked={isPublic} onChange={e => setIsPublic(e.target.checked)} />
            <span style={{ fontSize: '.88rem', color: 'var(--color-text)' }}>Công khai câu trả lời cho toàn bộ thí sinh trong kỳ thi</span>
          </label>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem', marginTop: '1.5rem' }}>
          <button type="button" onClick={onClose} className="ca-btn ca-btn-secondary">Hủy</button>
          <button type="submit" className="ca-btn ca-btn-primary" disabled={busy !== null}>{busy ? 'Đang gửi...' : 'Gửi câu trả lời'}</button>
        </div>
      </form>
    </CaModal>
  );
}

function ClarificationsContent({ contestKey }: { contestKey: string }) {
  const clarifications = useApi<Envelope<Clarification[]>>(caApi(contestKey, '/clarifications'));
  const [answering, setAnswering] = useState<Clarification | null>(null);
  const list = clarifications.data?.data;

  return (
    <>
      <div className="ca-panel">
        <div className="ca-panel-header">
          <h3 className="ca-panel-title">Thắc Mắc &amp; Khiếu Nại Từ Thí Sinh</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="ca-table">
            <thead>
              <tr>
                <th style={{ width: 75 }}>ID</th>
                <th>Thí Sinh</th>
                <th>Bài Tập</th>
                <th>Câu Hỏi</th>
                <th>Câu Trả Lời</th>
                <th style={{ textAlign: 'center' }}>Phạm Vi</th>
                <th style={{ textAlign: 'center' }}>Trạng Thái</th>
                <th style={{ textAlign: 'right' }}>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {!list ? <MessageRow cols={8} error={clarifications.error}>Đang tải thắc mắc...</MessageRow>
                : !list.length ? <MessageRow cols={8}>Chưa có câu hỏi nào từ thí sinh.</MessageRow>
                  : list.map(item => (
                    <tr key={item.id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-primary)' }}>#{item.id}</td>
                      <td><strong style={{ color: 'var(--color-text)' }} translate="no">{item.user}</strong></td>
                      <td><span style={{ color: 'var(--color-accent)', fontWeight: 700 }} translate="no">{item.problem_code}</span></td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: 240 }} translate="no">{item.question}</td>
                      <td style={{ color: item.is_answered ? 'var(--color-success)' : 'var(--color-text-muted)', maxWidth: 240 }}>
                        {item.answer ? <span translate="no">{item.answer}</span> : <em>Chưa trả lời</em>}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {item.is_public ? <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>Công khai</span> : <span style={{ color: 'var(--color-text-muted)' }}>Riêng tư</span>}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {item.is_answered ? <span className="ca-badge ca-badge-running">ANSWERED</span>
                          : <span className="ca-badge ca-badge-frozen" style={{ background: 'rgba(245,158,11,.15)', color: 'var(--color-warning)', borderColor: 'rgba(245,158,11,.3)' }}>PENDING</span>}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button type="button" onClick={() => setAnswering(item)} className="ca-btn ca-btn-primary" style={{ padding: '.28rem .65rem', fontSize: '.76rem' }}>
                          {item.is_answered ? 'Sửa đáp án' : 'Trả lời'}
                        </button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
      {answering && <AnswerModal contestKey={contestKey} item={answering} onClose={() => setAnswering(null)} onSaved={() => void clarifications.reload()} />}
    </>
  );
}

export default function ContestClarifications() {
  return (
    <ContestAdminLayout active="clarifications" title="Hỏi Đáp & Clarification" subtitle={key => `Phản hồi thắc mắc thí sinh kỳ thi ${key}`}>
      {key => <ClarificationsContent contestKey={key} />}
    </ContestAdminLayout>
  );
}

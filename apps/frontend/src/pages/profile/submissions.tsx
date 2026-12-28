import { useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { ProfileLayout } from '@/features/profile/ProfileLayout';
import { SubmissionRows } from '@/features/profile/SubmissionRows';
import { profileCss, type ProfileSubmission } from '@/features/profile/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Lịch sử bài nộp | CodeProOJ', css: profileCss({ css: 'profile-submissions' }) };

const PAGE_SIZE = 20;
const NO_FILTER = { problem: '', verdict: '', language: '' };

function Submissions({ username }: { username: string }) {
  const [draft, setDraft] = useState(NO_FILTER);
  const [filter, setFilter] = useState(NO_FILTER);
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), page_size: String(PAGE_SIZE) });
  if (filter.verdict) params.set('verdict', filter.verdict);
  if (filter.problem) params.set('problem', filter.problem);
  if (filter.language) params.set('language', filter.language);
  const list = useApi<{ total: number; results: ProfileSubmission[] }>(`/api/v1/users/${encodeURIComponent(username)}/submissions?${params}`, ['submissions']);
  const total = list.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const apply = (next: typeof NO_FILTER) => {
    setDraft(next);
    setFilter({ ...next, problem: next.problem.trim() });
    setPage(1);
  };
  const submit = (event: FormEvent) => { event.preventDefault(); apply(draft); };
  const message = list.error ? `Lỗi tải bài nộp: ${list.error.message}` : !list.data ? 'Đang tải danh sách bài nộp...' : '';

  return (
    <div className="profile-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h3 className="profile-card-title" style={{ margin: 0 }}><Icon name="document" /> Lịch sử bài nộp (Submission History)</h3>
        <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{list.data ? `Tổng cộng: ${total} bài nộp` : 'Đang tải...'}</span>
      </div>
      <form className="filter-bar" onSubmit={submit}>
        <input type="text" className="filter-input" aria-label="Lọc theo mã bài" placeholder="Mã bài (vd: SUMA)" style={{ width: 140 }}
          value={draft.problem} onChange={event => setDraft({ ...draft, problem: event.target.value })} />
        <select className="filter-select" aria-label="Lọc theo kết quả" value={draft.verdict} onChange={event => setDraft({ ...draft, verdict: event.target.value })}>
          <option value="">Tất cả kết quả (Verdict)</option>
          <option value="AC">Accepted (AC)</option>
          <option value="WA">Wrong Answer (WA)</option>
          <option value="TLE">Time Limit Exceeded (TLE)</option>
          <option value="MLE">Memory Limit Exceeded (MLE)</option>
          <option value="RTE">Runtime Error (RTE)</option>
          <option value="CE">Compilation Error (CE)</option>
        </select>
        <select className="filter-select" aria-label="Lọc theo ngôn ngữ" value={draft.language} onChange={event => setDraft({ ...draft, language: event.target.value })}>
          <option value="">Tất cả ngôn ngữ</option>
          <option value="CPP">C++</option>
          <option value="PYTHON">Python</option>
          <option value="JAVA">Java</option>
          <option value="C">C</option>
          <option value="PAS">Pascal</option>
        </select>
        <button type="submit" className="btn-profile-act primary" style={{ padding: '0.45rem 1rem' }}>Lọc</button>
        <button type="button" className="btn-profile-act" style={{ padding: '0.45rem 0.85rem' }} onClick={() => apply(NO_FILTER)}>Làm lại</button>
      </form>
      <div style={{ overflowX: 'auto' }}>
        <table className="profile-table">
          <thead>
            <tr>
              <th style={{ width: 80 }}>Mã</th><th>Bài tập</th><th style={{ width: 110 }}>Ngôn ngữ</th><th style={{ width: 100 }}>Kết quả</th>
              <th style={{ width: 90 }}>Điểm</th><th style={{ width: 100 }}>Thời gian</th><th style={{ width: 100 }}>Bộ nhớ</th><th style={{ width: 150 }}>Thời điểm</th>
            </tr>
          </thead>
          <tbody>
            {message ? <tr><td colSpan={8} style={{ textAlign: 'center', color: list.error ? 'var(--color-danger)' : 'var(--color-text-muted)', padding: '2rem' }} role={list.error ? 'alert' : 'status'}>{message}</td></tr>
              : <SubmissionRows rows={list.data!.results} empty="Không tìm thấy bài nộp nào phù hợp." full />}
          </tbody>
        </table>
      </div>
      <div className="pagination-bar">
        <span>{`Trang ${page} / ${pages} (${total} kết quả)`}</span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" className="page-btn" disabled={page <= 1 || list.loading} onClick={() => setPage(page - 1)}>← Trang trước</button>
          <button type="button" className="page-btn" disabled={page >= pages || list.loading} onClick={() => setPage(page + 1)}>Trang sau →</button>
        </div>
      </div>
    </div>
  );
}

export default function ProfileSubmissionsPage() {
  return (
    <ProfileLayout tab="submissions" title={name => `Bài nộp - ${name}`}>
      {(_, username) => <Submissions username={username} />}
    </ProfileLayout>
  );
}

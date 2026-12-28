import { useState } from 'react';
import { ProfileLayout } from '@/features/profile/ProfileLayout';
import { profileCss } from '@/features/profile/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Danh sách bài tập | CodeProOJ', css: profileCss() };

interface SolvedProblem { id: number; code: string; name: string }

const SOLVED = { color: 'var(--color-success)', bg: 'rgba(16, 185, 129, 0.12)', border: 'rgba(16, 185, 129, 0.3)' };
const ATTEMPTED = { color: 'var(--color-warning)', bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.3)' };

function Chips({ list, tone, loading }: { list?: SolvedProblem[]; tone: typeof SOLVED; loading: string }) {
  if (!list) return <div style={{ color: 'var(--color-text-muted)', padding: '1rem 0' }}>{loading}</div>;
  if (!list.length) return <div style={{ color: 'var(--color-text-muted)', padding: '0.5rem 0', fontStyle: 'italic' }}>Chưa có bài tập nào.</div>;
  return (
    <>
      {list.map(problem => (
        <a key={problem.id} href={`/problems/${encodeURIComponent(problem.code)}`} className="prob-tag-chip" title={problem.name} translate="no"
          style={{ background: tone.bg, borderColor: tone.border, color: tone.color }}>{problem.code}</a>
      ))}
    </>
  );
}

function Problems({ username }: { username: string }) {
  const [search, setSearch] = useState('');
  const { data, error } = useApi<{ solved: SolvedProblem[]; attempted: SolvedProblem[] }>(`/api/v1/users/${encodeURIComponent(username)}/problems`, ['submissions']);
  const text = search.toLowerCase().trim();
  const filter = (list?: SolvedProblem[]) => list?.filter(p => p.code.toLowerCase().includes(text) || (p.name || '').toLowerCase().includes(text));
  const failed = error && <div style={{ color: 'var(--color-danger)' }} role="alert">{`Không tải được danh sách bài tập: ${error.message}`}</div>;
  return (
    <>
      <div style={{ marginBottom: '1.25rem' }}>
        <input type="search" className="settings-input" aria-label="Tìm bài tập theo mã hoặc tên" placeholder="Tìm kiếm bài tập theo mã hoặc tên..." style={{ maxWidth: 400 }}
          value={search} onChange={event => setSearch(event.target.value)} />
      </div>
      <div className="profile-card">
        <h3 className="profile-card-title">
          <span style={{ color: 'var(--color-success)' }}>✅</span> Bài đã giải thành công (Solved Problems) - <span style={{ color: 'var(--color-success)' }}>{data?.solved.length ?? 0}</span>
        </h3>
        <div className="prob-tags-container">{failed || <Chips list={filter(data?.solved)} tone={SOLVED} loading="Đang tải bài đã giải..." />}</div>
      </div>
      <div className="profile-card">
        <h3 className="profile-card-title">
          <span style={{ color: 'var(--color-warning)' }}>⏳</span> Bài đã thử nhưng chưa giải được (Attempted) - <span style={{ color: 'var(--color-warning)' }}>{data?.attempted.length ?? 0}</span>
        </h3>
        <div className="prob-tags-container">{failed || <Chips list={filter(data?.attempted)} tone={ATTEMPTED} loading="Đang tải bài đã thử..." />}</div>
      </div>
    </>
  );
}

export default function ProfileProblemsPage() {
  return (
    <ProfileLayout tab="problems" title={name => `Bài tập - ${name}`}>
      {(_, username) => <Problems username={username} />}
    </ProfileLayout>
  );
}

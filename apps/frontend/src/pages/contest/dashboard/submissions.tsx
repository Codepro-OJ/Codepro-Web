import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { contestApi, contestCss, type ContestSubmissionRow, type V1 } from '@/features/contest/model';
import { SubHero } from '@/features/contest/SubHero';
import { SubmissionsTable } from '@/features/contest/tables';
import { useApi } from '@/lib/api';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Lịch Sử Bài Nộp Cuộc Thi | CodeProOJ', css: contestCss() };

export default function ContestSubmissions() {
  const [contestKey] = useState(() => query('contest'));
  const { data, error, loading, reload } = useApi<V1<ContestSubmissionRow[]>>(contestApi(contestKey, '/submissions'), ['submissions']);
  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
        <SubHero contestKey={contestKey} title="LỊCH SỬ BÀI NỘP CUỘC THI">
          <button type="button" className="btn btn-secondary" style={{ fontSize: '0.85rem', padding: '0.45rem 1rem' }} disabled={loading} onClick={reload}>Làm mới</button>
        </SubHero>
        <div className="card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
          <SubmissionsTable contestKey={contestKey} rows={data?.data || []} error={error} loading={loading} withName />
        </div>
      </main>
    </>
  );
}

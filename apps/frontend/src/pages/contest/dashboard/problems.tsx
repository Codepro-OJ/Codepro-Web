import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { contestCss, contestUrl } from '@/features/contest/model';
import { SubHero } from '@/features/contest/SubHero';
import { ProblemsTable, useDashboard } from '@/features/contest/tables';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Danh Sách Bài Tập Cuộc Thi | CodeProOJ', css: contestCss() };

export default function ContestProblems() {
  const [contestKey] = useState(() => query('contest'));
  const { data, error, loading } = useDashboard(contestKey);
  const button = { fontSize: '0.85rem', padding: '0.45rem 1rem' };
  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
        <SubHero contestKey={contestKey} title={data ? <>Danh sách bài tập: <span translate="no">{data.data.contest.name}</span></> : 'DANH SÁCH BÀI TẬP CUỘC THI'}>
          <a href={contestUrl(contestKey, '/ranking')} className="btn btn-secondary" style={button}>Bảng xếp hạng</a>
          <a href={contestUrl(contestKey, '/submissions')} className="btn btn-secondary" style={button}>Bài nộp của tôi</a>
        </SubHero>
        <div className="card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
          <ProblemsTable contestKey={contestKey} problems={data?.data.problems || []} error={error} loading={loading} />
        </div>
      </main>
    </>
  );
}

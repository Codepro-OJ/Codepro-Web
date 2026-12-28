import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { contestApi, contestCss, type Ranking, type V1 } from '@/features/contest/model';
import { SubHero } from '@/features/contest/SubHero';
import { emptyStyle, errorStyle, RankingTable } from '@/features/contest/tables';
import { useApi } from '@/lib/api';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bảng Điểm Cuộc Thi | CodeProOJ Scoreboard', css: contestCss() };

export default function ContestRanking() {
  const [contestKey] = useState(() => query('contest'));
  const { data, error, loading, reload } = useApi<V1<Ranking>>(contestApi(contestKey, '/ranking'), ['submissions']);
  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
        <SubHero contestKey={contestKey} backLabel="Quay lại Bảng điều khiển cuộc thi"
          lead={<><a href="/" style={{ color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>← Trang chủ</a><span style={{ color: 'var(--color-text-dim)' }}>•</span></>}
          title={data ? <>Bảng xếp hạng: <span translate="no">{data.data.contest.name}</span></> : 'BẢNG XẾP HẠNG THỜI GIAN THỰC'}>
          <div className="pulse-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '0.4rem 0.85rem', borderRadius: 9999, color: 'var(--color-success)', fontSize: '0.8rem', fontWeight: 700 }}>
            <span style={{ width: 8, height: 8, background: '#10b981', borderRadius: '50%' }} /> REALTIME SCOREBOARD
          </div>
          <button type="button" className="btn btn-secondary" style={{ fontSize: '0.85rem', padding: '0.45rem 1rem' }} disabled={loading} onClick={reload}>Làm mới</button>
        </SubHero>
        <div className="card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
          {error ? <div role="alert" style={errorStyle}>{`Lỗi tải bảng điểm: ${error.message}`}</div>
            : data ? <RankingTable contestKey={contestKey} ranking={data.data} full />
            : <div role="status" style={{ ...emptyStyle, padding: '3rem' }}>Đang tải dữ liệu xếp hạng...</div>}
        </div>
      </main>
    </>
  );
}

import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { contestCss } from '@/features/contest/model';
import { SubHero } from '@/features/contest/SubHero';
import { Announcements } from '@/features/contest/tables';
import { query } from '@/lib/format';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Thông Báo Cuộc Thi | CodeProOJ', css: contestCss({ table: false }) };

export default function ContestAnnouncements() {
  const [contestKey] = useState(() => query('contest'));
  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
        <SubHero contestKey={contestKey} title="THÔNG BÁO TỪ BAN TỔ CHỨC" />
        <div className="card" style={{ padding: '1.5rem' }}><Announcements contestKey={contestKey} /></div>
      </main>
    </>
  );
}

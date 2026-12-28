import type { CSSProperties, ReactNode } from 'react';
import { contestUrl } from './model';

/** Header card of the single-purpose contest pages: back link, title, actions on the right. */
export function SubHero({ contestKey, title, backLabel = '← Quay lại Bảng điều khiển cuộc thi', lead, children, style }: {
  contestKey: string; title: ReactNode; backLabel?: string; lead?: ReactNode; children?: ReactNode; style?: CSSProperties;
}) {
  const back = <a href={contestUrl(contestKey)} style={{ color: 'var(--color-primary)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>{backLabel}</a>;
  return (
    <div className="contest-hero-card" style={{ padding: '1.25rem 1.75rem', ...style }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          {lead ? <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>{lead}{back}</div> : back}
          <h1 style={{ fontSize: '1.5rem', color: 'var(--color-text)', fontWeight: 800, marginTop: '0.35rem' }}>{title}</h1>
        </div>
        {children && <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>{children}</div>}
      </div>
    </div>
  );
}

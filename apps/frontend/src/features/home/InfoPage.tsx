import type { ReactNode } from 'react';
import { Navbar } from '@/components/Navbar';

/** Stylesheets shared by the about/ and help/ pages, in the old cascade order. */
export const INFO_CSS = [
  '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
  '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
  '/frontend/css/components/card.css', '/frontend/css/responsive/mobile.css', '/frontend/css/pages/about-info.css',
  '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
];

const FOOTER_LINKS = [
  ['/frontend/html/about/index.html', 'Giới thiệu'],
  ['/frontend/html/help/rules.html', 'Quy chế thi'],
  ['/frontend/html/help/faq.html', 'Hỏi đáp (FAQ)'],
  ['/frontend/html/help/contact.html', 'Liên hệ'],
  ['/frontend/html/about/privacy.html', 'Chính sách bảo mật'],
  ['/frontend/html/about/terms.html', 'Điều khoản'],
];

/** Static information page: navbar, hero, content and the information footer. */
export function InfoPage({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="info-hero">
        <div className="container">
          <h1 className="info-title">{title}</h1>
          <p className="info-subtitle">{subtitle}</p>
        </div>
      </div>
      <main className="container" style={{ paddingBottom: '4rem' }}>{children}</main>
      <footer style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', padding: '2.5rem 0', marginTop: 'auto' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--color-text-muted)', fontSize: '0.875rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>© 2026 CodeProOJ</div>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            {FOOTER_LINKS.map(([href, label]) => <a key={href} href={href} style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>{label}</a>)}
          </div>
        </div>
      </footer>
    </>
  );
}

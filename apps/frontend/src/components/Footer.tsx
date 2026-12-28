export function Footer() {
  return (
    <footer style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', padding: '1.5rem 0', marginTop: '2rem' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)', fontSize: '.875rem', flexWrap: 'wrap', gap: '.5rem' }}>
        <div>© 2026 CodeProOJ</div>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <a href="/frontend/html/about/index.html">Giới thiệu</a>
          <a href="/frontend/html/help/rules.html">Quy chế thi</a>
          <a href="/frontend/html/help/faq.html">Trợ giúp</a>
          <a href="/frontend/html/about/privacy.html">Bảo mật</a>
        </div>
      </div>
    </footer>
  );
}

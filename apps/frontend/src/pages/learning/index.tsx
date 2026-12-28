import { isValidElement, useState, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { Navbar } from '@/components/Navbar';
import { CATEGORIES, getDetails, getFallback, getSections, type Category, type Topic } from '@/features/learning/topics';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'CodePro Wiki - Thư Viện Thuật Toán & Lập Trình Thi Đấu | CodeProOJ',
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/pages/learning-index.css',
    '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

const plain = (node: ReactNode): string => typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(plain).join(' ')
    : isValidElement(node) ? plain((node.props as { children?: ReactNode }).children) : '';

const searchText = (topic: Topic) => [topic.level, topic.meta, topic.name, plain(topic.summary), plain(topic.footer), topic.link || 'Đọc chuyên đề'].join(' ').toLowerCase();

function TopicCard({ topic, onOpen }: { topic: Topic; onOpen: () => void }) {
  return (
    <button type="button" className="topic-card" onClick={onOpen} style={{ textAlign: 'left', font: 'inherit', color: 'inherit', width: '100%' }}>
      <div>
        <div className="topic-badge-row">
          <span className={`topic-level ${topic.levelClass}`} style={topic.levelStyle}>{topic.level}</span>
          <span style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>{topic.meta}</span>
        </div>
        <h3 className="topic-name">{topic.name}</h3>
        <p className="topic-summary">{topic.summary}</p>
      </div>
      <div className="topic-footer">
        <span>{topic.footer}</span>
        <span className="topic-link">{`${topic.link || 'Đọc chuyên đề'} →`}</span>
      </div>
    </button>
  );
}

export default function Learning() {
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const text = search.toLowerCase().trim();
  const sections = getSections()
    .filter(section => category === 'all' || section.cat === category)
    .map(section => ({ ...section, topics: section.topics.filter(topic => searchText(topic).includes(text)) }))
    .filter(section => section.topics.length);
  const article = open ? getDetails()[open] || getFallback() : null;

  return (
    <>
      <Navbar />
      <div className="wiki-hero">
        <div className="container">
          <div className="wiki-badge"><Icon name="book" /> CodeProOJ WIKI &amp; KHO THUẬT TOÁN</div>
          <h1 className="wiki-title">Bài giảng</h1>
          <p className="wiki-desc">
            Hệ thống tài liệu chuyên đề thuật toán và cấu trúc dữ liệu chuẩn Olympic Tin học và ICPC. Được biên soạn chi tiết kèm mã nguồn C++ và bài tập rèn luyện.
          </p>
          <div className="wiki-search-box">
            <span className="search-icon" aria-hidden="true">🔍</span>
            <input type="search" className="wiki-search-input" aria-label="Tìm kiếm chuyên đề" value={search} onChange={event => setSearch(event.target.value)}
              placeholder="Tìm kiếm chuyên đề: Dijkstra, Segment Tree, Knapsack, Quy hoạch động..." />
          </div>
          <div className="wiki-categories">
            {CATEGORIES.map(([key, label]) => (
              <button key={key} type="button" className={`cat-chip${category === key ? ' active' : ''}`} aria-pressed={category === key} onClick={() => setCategory(key)}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      <main className="container" style={{ paddingBottom: '5rem' }}>
        {!sections.length && <p role="status" style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '3rem 0' }}>Không tìm thấy chuyên đề phù hợp.</p>}
        {sections.map(section => (
          <div key={section.cat} className="wiki-section">
            <div className="section-header">
              <div className="section-icon" style={section.iconStyle}>{section.icon}</div>
              {section.description ? (
                <div>
                  <h2 className="section-title">{section.title}</h2>
                  <div style={{ fontSize: '0.88rem', color: 'var(--wiki-muted)', marginTop: 2 }}>{section.description}</div>
                </div>
              ) : <h2 className="section-title">{section.title}</h2>}
            </div>
            <div className="topic-grid">
              {section.topics.map(topic => <TopicCard key={topic.key} topic={topic} onOpen={() => setOpen(topic.key)} />)}
            </div>
          </div>
        ))}
      </main>

      {article && (
        <Modal label={article.title} className="wiki-modal-box" onClose={() => setOpen(null)}>
          <button type="button" className="wiki-modal-close" aria-label="Đóng" onClick={() => setOpen(null)}>×</button>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>{article.badge}</span>
          <h2 style={{ fontSize: '1.75rem', color: 'var(--color-text)', margin: '0.5rem 0 1rem 0' }}>{article.title}</h2>
          <div style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{article.content}</div>
          <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
            <a href="/problems" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.88rem', textDecoration: 'none' }}>Vào kho bài tập rèn luyện →</a>
          </div>
        </Modal>
      )}

      <footer style={{ background: 'var(--color-bg-secondary)', borderTop: '1px solid var(--color-border-subtle)', padding: '2.5rem 0', marginTop: 'auto' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>
          <div>© 2026 CodeProOJ • CodePro Wiki Competitive Programming Platform. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <a href="/" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>Trang chủ</a>
            <a href="/problems" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Kho bài tập</a>
            <a href="/contests" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Cuộc thi</a>
            <a href="/ranking" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Bảng xếp hạng</a>
          </div>
        </div>
      </footer>
    </>
  );
}

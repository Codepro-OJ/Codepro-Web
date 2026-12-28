import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Khóa học & Lộ trình Luyện thuật toán | Coding Platform',
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

// The old cards claimed 12/18/15 lectures; no lectures exist, so the counts are gone.
const COURSES = [
  { color: 'var(--color-primary)', badge: 'badge-pending', level: 'Nhập môn', title: 'Lập trình C++ Cơ bản', note: 'Miễn phí',
    text: 'Biến, kiểu dữ liệu, vòng lặp, mảng, hàm và kỹ thuật xử lý I/O nhanh trong lập trình thi đấu.',
    href: '/frontend/html/problems/problem.html?code=APLUS', action: 'Bắt đầu học' },
  { color: 'var(--color-success)', badge: 'badge-ac', level: 'Trung cấp', title: 'Cấu trúc Dữ liệu & Giải thuật', note: 'Chuyên sâu',
    text: 'Stack, Queue, Vector, Set, Map, Cây phân đoạn (Segment Tree), Fenwick Tree và Disjoint Set Union (DSU).',
    href: '/frontend/html/problems/index.html', action: 'Xem bài tập' },
  { color: 'var(--color-warning)', badge: 'badge-ac', level: 'Chuyên đề', title: 'Quy hoạch Động (Dynamic Programming)', note: '',
    text: 'Tư duy bài toán con gối nhau, Knapsack, LIS, LCS, Quy hoạch động trên cây và quy hoạch động bitmask.',
    href: '/frontend/html/problems/problem.html?code=KNAPSACK', action: 'Luyện Knapsack' },
];

export default function Courses() {
  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>Lộ trình học</h1>
          <p style={{ color: 'var(--color-text-muted)' }}>Các khóa học từ nhập môn lập trình C++ đến chuẩn bị thi HSG Quốc gia và ICPC.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: '1.5rem' }}>
          {COURSES.map(course => (
            <div key={course.title} className="card" style={{ borderTop: `4px solid ${course.color}` }}>
              <span className={`badge ${course.badge}`}>{course.level}</span>
              <h2 style={{ margin: '0.75rem 0 0.5rem 0' }}>{course.title}</h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{course.text}</p>
              <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-success)', fontWeight: 600 }}>{course.note}</span>
                <a href={course.href} className="btn btn-primary" style={{ fontSize: '0.85rem' }}>{course.action}</a>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}

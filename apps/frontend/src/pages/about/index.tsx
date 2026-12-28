import { Icon } from '@/components/Icon';
import { INFO_CSS, InfoPage } from '@/features/home/InfoPage';
import { useHomeSummary } from '@/features/home/summary';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Giới thiệu Hệ thống | CodeProOJ', css: INFO_CSS };

const listStyle = { color: 'var(--color-text-secondary)', lineHeight: 2, marginLeft: '1.5rem', marginBottom: '1.5rem' };

export default function About() {
  const summary = useHomeSummary();
  const stats = summary.data?.stats;
  const value = (number?: number) => number?.toLocaleString('vi-VN') ?? (summary.error ? '—' : '…');
  return (
    <InfoPage title="Giới thiệu về CodeProOJ"
      subtitle="Trang chấm bài lập trình thi đấu: luyện tập, thi và xem kết quả từng test.">
      <div className="content-section">
        <h2 className="section-heading"><Icon name="award" /> CodeProOJ dùng để làm gì</h2>
        <p className="info-text">
          Bạn chọn bài, nộp mã nguồn và nhận kết quả từng test. Trường, câu lạc bộ có thể lập tổ chức riêng để giao bài và mở kỳ thi. Máy chấm nhận C, C++, Python, Java, Rust, Go, JavaScript, TypeScript, Kotlin, C# và Pascal.
        </p>

        <div className="stats-grid">
          <div className="stat-card"><div className="stat-num">{value(stats?.users)}</div><div className="stat-lbl">Thành viên</div></div>
          <div className="stat-card"><div className="stat-num">{value(stats?.problems)}</div><div className="stat-lbl">Bài tập</div></div>
          <div className="stat-card"><div className="stat-num">{value(stats?.submissions)}</div><div className="stat-lbl">Bài đã nộp</div></div>
        </div>

        <h2 className="section-heading"><Icon name="bolt" /> Bài nộp được chấm thế nào</h2>
        <ul style={listStyle}>
          <li>Bài nộp vào hàng đợi rồi được một trong các máy chấm nhận, biên dịch và chạy với giới hạn thời gian, bộ nhớ của đề.</li>
          <li>Đáp án được so khớp theo từng từ, theo sai số số thực, hoặc bằng trình chấm riêng của đề.</li>
          <li>Đề có thể tính điểm theo từng test hoặc theo nhóm test (subtask).</li>
          <li>Nếu máy chấm không hoạt động, bài nộp được ghi là lỗi hệ thống, không được tính là đúng.</li>
        </ul>
      </div>
    </InfoPage>
  );
}

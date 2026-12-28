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
      subtitle="Hệ thống chấm trực tuyến thế hệ mới dành cho cộng đồng Lập trình Thi đấu (Competitive Programming) Việt Nam, tích hợp chuẩn máy chấm quốc tế và bảo mật tối đa.">
      <div className="content-section">
        <h2 className="section-heading"><Icon name="award" /> Sứ mệnh của chúng tôi</h2>
        <p className="info-text">
          CodeProOJ ra đời với mục tiêu mang đến một môi trường luyện tập thuật toán hiện đại, tốc độ cao, hỗ trợ đa dạng ngôn ngữ lập trình (C++, C, Python, Java, Rust, Go, Pascal). Hệ thống cung cấp kho bài tập phong phú từ cấp độ nhập môn đến các kỳ thi HSG Quốc gia, Tin học Trẻ, Olympic Tin học Sinh viên và ICPC khu vực.
        </p>

        <div className="stats-grid">
          <div className="stat-card"><div className="stat-num">{value(stats?.users)}</div><div className="stat-lbl">Thành viên luyện tập</div></div>
          <div className="stat-card"><div className="stat-num">{value(stats?.problems)}</div><div className="stat-lbl">Bài tập chọn lọc</div></div>
          <div className="stat-card"><div className="stat-num">{value(stats?.submissions)}</div><div className="stat-lbl">Lượt chấm thời gian thực</div></div>
        </div>

        <h2 className="section-heading"><Icon name="bolt" /> Công nghệ &amp; Hạ tầng Máy chấm</h2>
        <p className="info-text">
          Hệ thống máy chấm được thiết kế trên mô hình cụm phân tán (Distributed Judge Cluster) với Sandbox bảo mật cao, đo lường chính xác thời gian CPU (CPU-time) và dung lượng bộ nhớ thực tế (RSS Memory), đảm bảo tính công bằng tuyệt đối cho các kỳ thi lớn.
        </p>
        <ul style={listStyle}>
          <li>Cụm máy chấm đa luồng với bộ xử lý Intel Xeon High-Performance.</li>
          <li>Công nghệ Linux cgroups v2 và Isolate sandbox chống can thiệp hệ thống.</li>
          <li>Hỗ trợ chấm tương tác (Interactive Problems), Two-steps Checker và Testlib chuẩn quốc tế.</li>
          <li>Hệ thống chống DDoS, chống Bot và lọc lưu lượng độc hại đa tầng.</li>
        </ul>

        <h2 className="section-heading">Đội ngũ Phát triển &amp; Cố vấn</h2>
        <p className="info-text">
          Nền tảng được xây dựng và duy trì bởi đội ngũ cựu thí sinh đoạt giải HSG Quốc gia, thành viên đội tuyển ICPC World Finals cùng các chuyên gia công nghệ tâm huyết với phong trào Tin học nước nhà.
        </p>
      </div>
    </InfoPage>
  );
}

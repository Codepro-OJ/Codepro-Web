import { ProblemTools, TOOLS_CSS } from '@/features/admin-content/ProblemTools';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Export Gói Đề (ZIP Package) | CodeProOJ Problem Setter Admin', css: TOOLS_CSS };

export default function ExportPage() {
  return (
    <ProblemTools title="Export Gói Đề (ZIP Package)" subtitle="Đóng gói toàn bộ dữ liệu bài toán và lời giải" active="export">
      <div className="card" style={{ padding: '2.5rem', maxWidth: 800 }}>
        <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>Xuất Đề Bài sang Gói Độc Lập (Export ZIP)</h3>
        <p role="status" style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '2rem' }}>
          Máy chủ chưa có chức năng xuất riêng từng bài tập. Bản lưu ZIP riêng tư (gồm gói đề, bộ test và bài nộp) hiện chỉ tạo được cho cả kỳ thi
          đã kết thúc, bằng nút "Tải bản lưu ZIP" trong trang quản lý kỳ thi.
        </p>
        <a href="/admin/contests" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>Đến danh sách kỳ thi</a>
      </div>
    </ProblemTools>
  );
}

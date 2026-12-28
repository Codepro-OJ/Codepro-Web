import { ProblemTools, TOOLS_CSS } from '@/features/admin-content/ProblemTools';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Import Gói Đề (ZIP Package) | CodeProOJ Problem Setter Admin', css: TOOLS_CSS };

export default function ImportPage() {
  return (
    <ProblemTools title="Import Gói Đề (ZIP Package)" subtitle="Nhập đề thi và bộ test chuẩn tự động từ file zip" active="import">
      <div className="card" style={{ padding: '2.5rem', maxWidth: 800 }}>
        <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>Nhập Đề Bài từ Gói ZIP</h3>
        <p role="status" style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '2rem' }}>
          Máy chủ chưa hỗ trợ nhập trọn gói đề (đề bài, checker, ảnh) từ một file ZIP. Hiện có thể tạo bài trong Studio rồi tải bộ test dạng ZIP
          (các file <code>01.in</code>, <code>01.out</code>...) ở tab "Bộ Testcases".
        </p>
        <a href="/admin/problems/create" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>Mở Problem Setter Studio</a>
      </div>
    </ProblemTools>
  );
}

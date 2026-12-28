import { Icon } from '@/components/Icon';
import { JudgeFileCard, ProblemTools, TOOLS_CSS } from '@/features/admin-content/ProblemTools';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Custom Checker (Testlib C++) | CodeProOJ Problem Setter Admin', css: TOOLS_CSS };

export default function CheckerPage() {
  return (
    <ProblemTools title="Custom Checker (Testlib C++)" subtitle="Biên tập bộ so khớp kết quả tùy biến theo chuẩn Testlib" active="checker">
      <JudgeFileCard kind="checker" heading={<><Icon name="settings" /> Cấu hình Bộ Chấm Testlib (Custom Checker)</>}
        description="Hỗ trợ kiểm tra đáp án số thực với sai số epsilon, nhiều đáp án tương đương, hoặc đồ thị tùy biến." />
    </ProblemTools>
  );
}

import { Icon } from '@/components/Icon';
import { JudgeFileCard, ProblemTools, TOOLS_CSS } from '@/features/admin-content/ProblemTools';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Testcase Validator (Thẩm định dữ liệu) | CodeProOJ Problem Setter Admin', css: TOOLS_CSS };

export default function ValidatorPage() {
  return (
    <ProblemTools title="Testcase Validator (Thẩm định dữ liệu)" subtitle="Kiểm soát tính hợp lệ của toàn bộ bộ test" active="validator">
      <JudgeFileCard kind="validator" heading={<><Icon name="shield" /> Bộ Kiểm Định Dữ Liệu Vào (Input Validator)</>}
        description="Đảm bảo tất cả các file testcase tuân thủ nghiêm ngặt giới hạn đề bài." />
    </ProblemTools>
  );
}

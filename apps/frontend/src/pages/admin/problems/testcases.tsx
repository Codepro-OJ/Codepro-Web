import { ProblemSelect, ProblemTools, TOOLS_CSS, useProblemChoice } from '@/features/admin-content/ProblemTools';
import { TestcaseTable, useTestcases } from '@/features/admin-content/package';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Quản lý Bộ Test & Subtask | CodeProOJ Problem Setter Admin', css: TOOLS_CSS };

export default function TestcasesPage() {
  const choice = useProblemChoice();
  const tests = useTestcases(choice.code);
  const list = tests.data?.data.testcases || [];
  const subtasks = [...new Set(list.map(test => test.subtask))].sort((a, b) => a - b).map(subtask => {
    const cases = list.filter(test => test.subtask === subtask);
    return { subtask, count: cases.length, points: cases.reduce((sum, test) => sum + test.points, 0) };
  });
  return (
    <ProblemTools title="Quản lý Bộ Test & Subtask" subtitle="Phân phối điểm số và cấu hình subtask" active="testcases">
      <div className="card" style={{ padding: '2rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ color: 'var(--color-primary)' }}>Quản Lý Bộ Test &amp; Thang Điểm Subtask</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Điểm của từng test và subtask lấy từ gói đề. Thêm, xóa hoặc nhập test trong tab "Bộ Testcases" của Studio.</p>
        </div>
        <ProblemSelect choice={choice} />
        {!choice.code ? <p style={{ color: 'var(--color-text-muted)' }}>Chọn một bài tập để xem bộ test.</p> : (
          <>
            {subtasks.length > 0 && (
              <table className="table" style={{ width: '100%', marginBottom: '1.5rem' }}>
                <thead><tr><th>Subtask</th><th>Số test</th><th>Điểm số</th></tr></thead>
                <tbody>
                  {subtasks.map(row => (
                    <tr key={row.subtask}><td><strong>{`Subtask ${row.subtask}`}</strong></td><td>{`${row.count} tests`}</td><td>{`${row.points} đ`}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
            <div style={{ overflowX: 'auto' }}><TestcaseTable tests={tests} /></div>
          </>
        )}
      </div>
    </ProblemTools>
  );
}

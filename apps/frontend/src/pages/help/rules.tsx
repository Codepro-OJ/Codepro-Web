import { Icon } from '@/components/Icon';
import { INFO_CSS, InfoPage } from '@/features/home/InfoPage';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Quy chế Kỳ thi | CodeProOJ', css: INFO_CSS };

export default function Rules() {
  return (
    <InfoPage title="Quy chế Kỳ thi & Quy định Thi đấu"
      subtitle="Các quy định bắt buộc đối với tất cả thí sinh tham gia các kỳ thi có chấm điểm và xếp hạng Rating trên hệ thống CodeProOJ.">
      <div className="content-section">
        <h2 className="section-heading"><Icon name="judge" /> 1. Nguyên tắc Liêm chính &amp; Chống Gian lận</h2>
        <p className="info-text">
          Mọi thí sinh tham gia kỳ thi cá nhân phải tự lực giải quyết các bài toán. Nghiêm cấm mọi hành vi chia sẻ mã nguồn, trao đổi lời giải dưới bất kỳ hình thức nào trong thời gian diễn ra cuộc thi.
        </p>
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', borderLeft: '4px solid #ef4444', padding: '1rem 1.5rem', borderRadius: 4, marginBottom: '1.5rem', color: 'var(--color-danger)' }}>
          <strong>Cảnh báo nghiêm khắc:</strong> Hệ thống tự động phân tích độ tương đồng mã nguồn (MOSS &amp; AST Token Analysis) sau mỗi kỳ thi. Mọi bài thi trùng lặp ý tưởng bất thường hoặc dùng AI sinh mã sẽ bị hủy kết quả, phạt trừ 200 điểm Rating và khóa tài khoản vĩnh viễn.
        </div>

        <h2 className="section-heading">⏱️ 2. Thể thức Chấm điểm &amp; Bảng xếp hạng</h2>
        <p className="info-text">Hệ thống hỗ trợ 3 thể thức chính:</p>
        <ul style={{ color: 'var(--color-text-secondary)', lineHeight: 2, marginLeft: '1.5rem', marginBottom: '1.5rem' }}>
          <li><strong>Thể thức ICPC:</strong> Tính theo số bài làm đúng (Accepted) và tổng thời gian phạt (Penalty). Mỗi lần nộp sai tính thêm 20 phút phạt nếu sau đó giải đúng.</li>
          <li><strong>Thể thức IOI / HSG Quốc gia:</strong> Cho phép chấm điểm từng phần (Subtasks). Điểm tổng là tổng điểm cao nhất đạt được của từng subtask.</li>
          <li><strong>Thể thức Codeforces / AtCoder:</strong> Điểm của bài toán giảm dần theo thời gian làm bài, khuyến khích tốc độ tư duy.</li>
        </ul>

        <h2 className="section-heading">3. Quy định Đóng băng Bảng xếp hạng (Freeze Scoreboard)</h2>
        <p className="info-text">
          Trong các cuộc thi chính thức, bảng xếp hạng sẽ được đóng băng (thường là 60 phút cuối cùng) để tạo tính hồi hộp và kịch tính. Trong thời gian này, thí sinh vẫn nộp bài bình thường nhưng trạng thái kết quả chỉ hiển thị dạng "Pending" trên bảng điểm chung.
        </p>

        <h2 className="section-heading"><Icon name="shield" /> 4. Nghiêm cấm Tấn công Hệ thống</h2>
        <p className="info-text">
          Nghiêm cấm các hành vi: cố ý đọc dữ liệu file testcase trên server, khai thác lỗ hổng bảo mật máy chấm, thực hiện tấn công từ chối dịch vụ (DoS/DDoS) hoặc spam nộp bài liên tục làm nghẽn hàng đợi chấm.
        </p>
      </div>
    </InfoPage>
  );
}

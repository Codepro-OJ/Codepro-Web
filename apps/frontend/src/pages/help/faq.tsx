import type { ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { INFO_CSS, InfoPage } from '@/features/home/InfoPage';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Hỏi đáp & Hướng dẫn (FAQ) | CodeProOJ', css: INFO_CSS };

const VERDICTS = [
  ['ac', 'AC', 'Accepted - Đúng toàn bộ testcase', 'Chương trình của bạn đã vượt qua tất cả các bộ dữ liệu kiểm tra trong giới hạn thời gian và bộ nhớ quy định. Xin chúc mừng!'],
  ['wa', 'WA', 'Wrong Answer - Kết quả sai', 'Chương trình chạy bình thường nhưng kết quả đầu ra (output) không khớp với đáp án mẫu. Hãy kiểm tra các trường hợp biên, tràn số (overflow) hoặc định dạng khoảng trắng.'],
  ['tle', 'TLE', 'Time Limit Exceeded - Chạy quá thời gian', 'Chương trình chạy lâu hơn giới hạn thời gian cho phép (ví dụ > 1.0 giây). Bạn cần tối ưu hóa độ phức tạp thuật toán (ví dụ từ O(N^2) xuống O(N log N)) hoặc dùng kỹ thuật Fast I/O.'],
  ['mle', 'MLE', 'Memory Limit Exceeded - Tràn bộ nhớ', 'Chương trình cấp phát bộ nhớ vượt quá dung lượng cho phép (ví dụ > 256MB). Hãy kiểm tra kích thước mảng tĩnh, đệ quy vô hạn hoặc bộ nhớ động chưa giải phóng.'],
  ['rte', 'RTE', 'Runtime Error - Lỗi thực thi', 'Chương trình bị tắt đột ngột do vi phạm bộ nhớ: chia cho 0, truy cập mảng ngoài giới hạn (out-of-bounds index), stack overflow hoặc lệnh assert thất bại.'],
  ['ce', 'CE', 'Compilation Error - Lỗi biên dịch', 'Trình biên dịch không thể dịch mã nguồn của bạn thành file thực thi. Hãy bấm vào biểu tượng lỗi để xem chi tiết log biên dịch từ GCC/Clang/Python.'],
];

const Item = ({ q, children }: { q: ReactNode; children: ReactNode }) => (
  <div className="faq-item"><div className="faq-q">{q}</div><div className="faq-a">{children}</div></div>
);

export default function Faq() {
  return (
    <InfoPage title="Hỏi đáp & Hướng dẫn (FAQ)"
      subtitle="Giải đáp tất cả các thắc mắc thường gặp về máy chấm, các trạng thái phán quyết, ngôn ngữ lập trình và tài khoản.">
      <div className="content-section">
        <h2 className="section-heading" style={{ marginBottom: '1.5rem' }}><Icon name="document" /> Ý nghĩa các trạng thái phán quyết (Verdicts)</h2>
        {VERDICTS.map(([key, code, title, text]) => (
          <Item key={key} q={<><span className={`badge-verdict badge-${key}`} translate="no">{code}</span> {title}</>}>{text}</Item>
        ))}

        <h2 className="section-heading" style={{ marginTop: '2.5rem', marginBottom: '1.5rem' }}>Các câu hỏi thường gặp khác</h2>
        <Item q="Làm thế nào để tăng tốc vào/ra (Fast I/O) trong C++?">
          Thêm 2 dòng lệnh sau vào đầu hàm <code>main()</code>:
          <pre style={{ background: 'var(--code-bg)', padding: '0.75rem', borderRadius: 6, marginTop: '0.5rem', color: 'var(--code-color)' }}>{'ios_base::sync_with_stdio(false);\ncin.tie(NULL);'}</pre>
          Đồng thời dùng <code>{"'\\n'"}</code> thay vì <code>endl</code> để tránh flush đệm liên tục.
        </Item>
        <Item q="Độ lớn kiểu dữ liệu nguyên và tránh tràn số như thế nào?">
          Kiểu <code>int</code> trong C++ có phạm vi xấp xỉ [-2×10^9, 2×10^9]. Nếu tổng hoặc tích các số có thể vượt qua 2 tỷ, bạn phải sử dụng kiểu <code>long long</code> (phạm vi xấp xỉ 9×10^18) hoặc <code>__int128_t</code>.
        </Item>
        <Item q="Hệ thống tính điểm xếp hạng Rating như thế nào?">
          Hệ thống áp dụng thuật toán Elo cải tiến tương tự Codeforces. Sau mỗi kỳ thi Rated, rating của thí sinh sẽ được cập nhật dựa trên kỳ vọng thứ hạng và thứ hạng thực tế đạt được trong cuộc thi.
        </Item>
      </div>
    </InfoPage>
  );
}

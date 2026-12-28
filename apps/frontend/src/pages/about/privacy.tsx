import { Icon } from '@/components/Icon';
import { INFO_CSS, InfoPage } from '@/features/home/InfoPage';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Chính sách Bảo mật | CodeProOJ', css: INFO_CSS };

export default function Privacy() {
  return (
    <InfoPage title="Chính sách Bảo mật Thông tin"
      subtitle="Cam kết bảo vệ dữ liệu cá nhân, quyền riêng tư và minh bạch thông tin người dùng trên nền tảng CodeProOJ.">
      <div className="content-section">
        <h2 className="section-heading"><Icon name="lock" /> 1. Dữ liệu chúng tôi thu thập</h2>
        <p className="info-text">
          Khi bạn đăng ký và tham gia luyện tập trên CodeProOJ, chúng tôi thu thập: Tên đăng nhập, Địa chỉ Email, Trường học / Tổ chức (tùy chọn), Địa chỉ IP phục vụ mục đích bảo mật chống bot, và lịch sử mã nguồn nộp bài của bạn.
        </p>

        <h2 className="section-heading">2. Quản lý Mật khẩu &amp; An toàn Tài khoản</h2>
        <p className="info-text">
          Mật khẩu người dùng được băm mã hóa một chiều bằng thuật toán PBKDF2 với SHA256 và chuỗi muối (salt) độ dài cao. Không ai, kể cả Quản trị viên hệ thống, có thể xem được mật khẩu gốc của bạn.
        </p>

        <h2 className="section-heading">3. Quyền riêng tư của Mã nguồn (Source Code Privacy)</h2>
        <p className="info-text">
          Mã nguồn bài làm của bạn trong các kỳ thi đang diễn ra được bảo vệ hoàn toàn và chỉ có máy chấm cùng Quản trị viên có quyền truy cập. Sau khi kỳ thi kết thúc, mã nguồn có thể được mở công khai cho mục đích học tập theo quy định của ban tổ chức từng kỳ thi.
        </p>

        <h2 className="section-heading">4. Cookie &amp; Phiên làm việc</h2>
        <p className="info-text">
          Chúng tôi sử dụng Cookie và LocalStorage nhằm lưu trạng thái phiên đăng nhập bảo mật và ghi nhớ tùy chọn giao diện (Sáng/Tối, Ngôn ngữ code mặc định). Chúng tôi cam kết không chia sẻ dữ liệu người dùng cho bất kỳ bên thứ ba vì mục đích quảng cáo thương mại.
        </p>
      </div>
    </InfoPage>
  );
}

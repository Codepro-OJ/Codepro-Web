import { Icon } from '@/components/Icon';
import { INFO_CSS, InfoPage } from '@/features/home/InfoPage';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Điều khoản Dịch vụ | CodeProOJ', css: INFO_CSS };

export default function Terms() {
  return (
    <InfoPage title="Điều khoản Sử dụng Dịch vụ"
      subtitle="Thỏa thuận người dùng và điều khoản pháp lý khi sử dụng hệ thống máy chấm CodeProOJ.">
      <div className="content-section">
        <h2 className="section-heading">1. Chấp thuận Điều khoản</h2>
        <p className="info-text">
          Bằng việc truy cập hoặc đăng ký tài khoản trên CodeProOJ, bạn đồng ý tuân thủ toàn bộ các điều khoản và quy định được nêu tại trang này. Nếu không đồng ý, bạn có thể ngừng sử dụng dịch vụ.
        </p>

        <h2 className="section-heading"><Icon name="judge" /> 2. Trách nhiệm của Người dùng</h2>
        <p className="info-text">
          Người dùng chịu hoàn toàn trách nhiệm về nội dung bình luận, bài viết blog và mã nguồn đăng tải trên hệ thống. Nghiêm cấm phát tán nội dung vi phạm pháp luật, xúc phạm nhân phẩm người khác hoặc chứa mã độc hại.
        </p>

        <h2 className="section-heading">3. Quyền khóa tài khoản và Chấm dứt dịch vụ</h2>
        <p className="info-text">
          Ban quản trị CodeProOJ có toàn quyền tạm ngưng hoặc khóa vĩnh viễn tài khoản người dùng nếu phát hiện vi phạm quy chế thi cử, gian lận kết quả, hoặc cố tình làm gián đoạn hạ tầng máy chấm.
        </p>
      </div>
    </InfoPage>
  );
}

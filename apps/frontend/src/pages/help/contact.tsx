import { Icon } from '@/components/Icon';
import { INFO_CSS, InfoPage } from '@/features/home/InfoPage';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Liên hệ Ban Quản trị | CodeProOJ', css: INFO_CSS };

const row = { display: 'flex', gap: '0.75rem', alignItems: 'center' };
const link = { color: 'var(--color-primary)' };

// The old support form only showed a success alert and sent nothing; there is no backend endpoint for it, so it is left out.
export default function Contact() {
  return (
    <InfoPage title="Liên hệ Ban Quản trị & Hỗ trợ Kỹ thuật"
      subtitle="Chúng tôi luôn sẵn sàng lắng nghe phản hồi, đóng góp đề thi và hỗ trợ giải đáp sự cố kỹ thuật.">
      <div className="content-section">
        <h2 className="section-heading">Kênh Thông tin Trực tiếp</h2>
        <p className="info-text">Bạn có thể liên hệ với ban điều hành hệ thống qua các kênh chính thức sau:</p>
        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', color: 'var(--color-text-secondary)' }}>
          <div style={row}>
            <span style={{ fontSize: '1.5rem' }}>📧</span>
            <div>
              <strong>Email Hỗ trợ:</strong><br />
              <a href="mailto:support@codingoj.vn" style={link}>support@codingoj.vn</a> / <a href="mailto:admin@codeprooj.com" style={link}>admin@codeprooj.com</a>
            </div>
          </div>
          <div style={row}>
            <span style={{ fontSize: '1.5rem' }}><Icon name="send" /></span>
            <div>
              <strong>Cộng đồng Discord / Facebook:</strong><br />
              <a href="https://facebook.com/codeprooj" target="_blank" rel="noopener noreferrer" style={link}>fb.com/codeprooj.com</a> • Discord CP Vietnam
            </div>
          </div>
          <div style={row}>
            <span style={{ fontSize: '1.5rem' }}>🏢</span>
            <div>
              <strong>Trụ sở Điều phối:</strong><br />
              Hà Nội &amp; TP. Hồ Chí Minh, Việt Nam
            </div>
          </div>
        </div>
      </div>
    </InfoPage>
  );
}

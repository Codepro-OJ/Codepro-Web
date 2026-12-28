import type { ReactNode } from 'react';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Tải CodeProOJ Client',
  css: ['/frontend/css/global/theme.css', '/frontend/css/global/icons.css', '/frontend/css/global/site-refresh.css', '/frontend/css/client/download.css'],
};

/** GET /client/releases, served by the gateway (apps/web/client-downloads.js). */
interface Release { version: string; file: string; bytes: number; sha256: string }
type Platform = 'windows' | 'mac-arm64' | 'mac-x64' | 'linux-x64';

const LABELS: Record<Platform, string> = {
  windows: 'Tải cho Windows (.exe)',
  'mac-arm64': 'Tải cho Apple Silicon (.dmg)',
  'mac-x64': 'Tải cho Intel (.dmg)',
  'linux-x64': 'Tải cho Linux x64 (.deb)',
};

function Download({ platform, prefix, secondary = false, fallback = '', releases }: {
  platform: Platform; prefix?: string; secondary?: boolean; fallback?: string; releases: Partial<Record<Platform, Release>> | null;
}) {
  const entry = releases?.[platform];
  const className = `download-button${secondary ? ' secondary' : ''}`;
  if (!entry) {
    const text = releases ? `${LABELS[platform].split(' (')[0]} · Chưa phát hành` : `${prefix ? `${prefix} · ` : ''}Đang kiểm tra…`;
    return (
      <>
        <a className={`${className} is-unavailable`} aria-disabled="true">{text}</a>
        <p className="artifact-detail">{releases ? 'Bản cài đang được chuẩn bị.' : fallback}</p>
      </>
    );
  }
  return (
    <>
      <a className={className} href={`/client/download/${platform}`}>{LABELS[platform]}</a>
      <p className="artifact-detail" translate="no">{`v${entry.version} · ${(entry.bytes / 1024 / 1024).toFixed(1)} MB · SHA-256: ${entry.sha256}`}</p>
    </>
  );
}

function Card({ icon, name, subtitle, children, instruction }: { icon: ReactNode; name: string; subtitle: string; children: ReactNode; instruction: ReactNode }) {
  return (
    <article className="platform-card">
      {icon}
      <h3>{name}</h3>
      <p className="platform-subtitle">{subtitle}</p>
      {children}
      <p className="platform-instruction">{instruction}</p>
    </article>
  );
}

export default function ClientDownload() {
  const { data, error } = useApi<{ downloads: Partial<Record<Platform, Release>> }>('/client/releases');
  // After an error every button reads "Chưa phát hành", as on the old page.
  const releases = data ? data.downloads || {} : error ? {} : null;
  const available = Object.keys(data?.downloads || {}).length;
  const status = error ? 'Không thể kiểm tra bản phát hành. Hãy tải lại trang sau.'
    : !data ? 'Đang kiểm tra các bản cài đã phát hành…'
      : available ? `Đã có ${available} bản cài để tải. Chọn đúng hệ điều hành và loại chip của máy bạn.`
        : 'Chưa có bản cài nào trên máy chủ. Vui lòng quay lại sau.';

  return (
    <div className="shell">
      <header className="header">
        <a className="brand" href="/"><img src="/frontend/assets/icons/favicon.svg" width="32" height="32" alt="" />CodePro<span>OJ</span></a>
        <nav aria-label="Điều hướng chính"><a href="/problems">Bài tập</a><a href="/contests">Cuộc thi</a></nav>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">CodeProOJ Client</h1>
            <p>Đọc đề, viết C++ hoặc Python, chạy thử và nộp bài ngay trên máy tính.</p>
            <a className="hero-action" href="#downloads">Chọn bản cho máy của bạn <span aria-hidden="true">↓</span></a>
            <p className="connection-note">Bản hiện tại kết nối Web Gateway CodeProOJ tại <code>127.0.0.1:8888</code>. Cần chạy gateway trên cùng máy cho đến khi hệ thống có địa chỉ công khai.</p>
          </div>
          <div className="preview" aria-label="Minh họa giao diện CodeProOJ Client">
            <div className="preview-top"><i /><i /><i /></div>
            <div className="preview-body">
              <div className="preview-side"><div>CodeProOJ</div><div>Bài tập</div><div>Bài nộp</div></div>
              <div className="preview-main">
                <strong>Không gian làm bài</strong>
                <div className="preview-card">A + B<br /><small>100 điểm · 1 giây</small></div>
                <div className="preview-card preview-code" translate="no">
                  <b>#include</b> {'<bits/stdc++.h>'}<br />using namespace std;<br /><br />int main() {'{'}<br />{'\u00a0\u00a0int a, b; cin >> a >> b;'}<br />{'\u00a0\u00a0cout << a + b;'}<br />{'}'}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="download-section" id="downloads" aria-labelledby="download-title">
          <div className="section-heading">
            <div><h2 id="download-title">Tải về</h2></div>
            <p role="status">{status}</p>
          </div>
          <div className="platform-grid">
            <Card name="Windows" subtitle="Windows 10/11 · x64"
              icon={<svg className="platform-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4.4 11 3v8H2zm10-1.5L22 1.5V11H12zM2 12h9v8L2 18.6zm10 0h10v9.5L12 20z" fill="currentColor" /></svg>}
              instruction={<>Mở tệp <code>.exe</code> sau khi tải. Chọn trình biên dịch C++ hoặc Python trong phần Cài đặt của ứng dụng.</>}>
              <Download platform="windows" releases={releases} fallback="Bản portable, không cần cài đặt." />
            </Card>
            <Card name="macOS" subtitle="macOS 13 trở lên · Apple Silicon / Intel"
              icon={<svg className="platform-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 2.4c-1 .2-2.2 1-2.7 1.8-.5.7-.8 1.6-.7 2.4 1 .1 2-.4 2.7-1.1.7-.8 1.1-1.8 1.1-2.8-.1-.1-.3-.3-.4-.3ZM20 17.2c-.5 1.1-.8 1.6-1.4 2.6-.8 1.2-1.9 2.7-3.3 2.7-1.2 0-1.5-.8-3.1-.8s-2 .8-3.1.8c-1.3 0-2.3-1.4-3.1-2.6-1.8-2.8-3.2-7.9-1.3-11.1.9-1.6 2.5-2.5 4.2-2.5 1.3 0 2.4.9 3.2.9s2.1-1 3.7-.9c1.4.1 2.8.8 3.6 2-.1.1-2.2 1.3-2.2 3.8 0 3 2.6 4 2.8 4.1Z" fill="currentColor" /></svg>}
              instruction={<>Mở tệp <code>.dmg</code>, kéo CodeProOJ Client vào Applications. Chọn đúng loại chip trong “Giới thiệu về máy Mac này”.</>}>
              <Download platform="mac-arm64" prefix="Apple Silicon" releases={releases} />
              <Download platform="mac-x64" prefix="Intel" secondary releases={releases} />
            </Card>
            <Card name="Linux" subtitle="Ubuntu 22.04+ / Debian 12 · x64"
              icon={<svg className="platform-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="1" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M8 21h8m-4-4v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}
              instruction={<>Cài tệp <code>.deb</code> bằng <code>sudo apt install ./ten-tep.deb</code>. Cài thêm <code>g++</code> và dịch vụ lưu mật khẩu như GNOME Keyring.</>}>
              <Download platform="linux-x64" prefix="Linux x64" releases={releases} />
            </Card>
          </div>
          <p className="download-footnote">Cài và chạy thử ứng dụng trước buổi thi. Các bản macOS chưa ký số có thể cần xác nhận trong phần Bảo mật của hệ điều hành.</p>
        </section>

        <section className="features" aria-labelledby="features-title">
          <h2 id="features-title">Làm bài thuận tiện hơn</h2>
          <div className="feature-grid">
            <div className="feature"><h3>Bài tập ngay trong client</h3><p>Tìm bài, đọc đề và chọn ngôn ngữ từ dữ liệu CodeProOJ.</p></div>
            <div className="feature"><h3>Bản nháp trên máy</h3><p>Mã nguồn tự lưu. Mở và lưu các tệp C++ hoặc Python của bạn.</p></div>
            <div className="feature"><h3>Chạy thử và nộp bài</h3><p>Dùng compiler trên máy để thử nhanh, sau đó gửi bài lên hệ thống chấm.</p></div>
          </div>
        </section>
      </main>
      <footer className="footer">© CodeProOJ · <a href="/">Quay về trang chủ</a></footer>
    </div>
  );
}

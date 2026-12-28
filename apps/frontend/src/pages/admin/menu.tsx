import { useState, type ReactNode } from 'react';
import { AdminGuard } from '@/components/AdminGuard';
import { Navbar } from '@/components/Navbar';
import type { ContestSummary } from '@/features/admin-content/model';
import { useApi } from '@/lib/api';
import { logout } from '@/lib/auth';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Menu Quản Trị Hệ Thống | CodeProOJ Admin Hub',
  css: [
    '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
    '/frontend/css/global/common.css', '/frontend/css/global/theme.css', '/frontend/css/global/icons.css',
    '/frontend/css/components/navbar.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/pages/admin-system-menu.css', '/frontend/css/global/site-refresh.css',
  ],
};

type Link = [label: string, href: string];
type Org = { name: string; slug: string; can_manage?: boolean };
type Ongoing = ContestSummary & { status?: string };

interface CardData {
  variant?: string;
  keywords: string;
  icon: ReactNode;
  /** Background and text colour of the icon box. */
  tint: [string, string];
  title: string;
  /** Titles and codes typed by users must not be translated. */
  userTitle?: boolean;
  badge: [text: string, color: string];
  desc: string;
  links?: Link[];
  select?: ReactNode;
  footer: string;
  action: Link;
}

interface SectionData {
  id: string;
  color: string;
  icon: ReactNode;
  title: string;
  cards: CardData[];
}

const svg = (children: ReactNode, size = 24, width = 2.2) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const mix = (name: string, percent: number) => `color-mix(in srgb, var(--color-${name}) ${percent}%, transparent)`;

const WAF_MODES: Record<string, string> = { normal: 'TIÊU CHUẨN', high: 'CẢNH GIÁC CAO', under_attack: 'UNDER ATTACK' };

function liveCard({ key, name }: Ongoing): CardData {
  const base = `/admin/contests/${encodeURIComponent(key)}`;
  return {
    variant: 'featured-card',
    keywords: `contest live dang dien ra dashboard bang diem ${key}`,
    icon: svg(<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />),
    tint: ['rgba(220, 38, 38, 0.2)', 'var(--color-danger)'],
    title: name,
    userTitle: true,
    badge: ['Đang Diễn Ra', 'red'],
    desc: `Bảng điều khiển riêng của Kỳ thi ${name}. Quản trị trực tiếp đề bài, thí sinh, bài nộp và giám khảo.`,
    links: [['Dashboard', `${base}/dashboard`], ['Cài đặt', `${base}/settings`], ['Đề thi', `${base}/problems`], ['Bảng điểm', `${base}/ranking`], ['Giám khảo', `${base}/jury`], ['Nhật ký', `${base}/audit`]],
    footer: `Mã: ${key}`,
    action: ['Vào Quản Trị →', `${base}/dashboard`],
  };
}

function sections(ongoing: Ongoing[], org: { select: ReactNode; slug: string; status: string }): SectionData[] {
  const orgLink = (page: string) => (org.slug ? `/frontend/html/organization/admin/${page}.html?org=${encodeURIComponent(org.slug)}` : '/admin/organizations');
  const green: [string, string] = ['rgba(16, 185, 129, 0.15)', 'var(--color-success)'];
  const amber: [string, string] = ['rgba(245, 158, 11, 0.15)', 'var(--color-warning)'];
  const red: [string, string] = ['rgba(239, 68, 68, 0.15)', 'var(--color-danger)'];
  const blue: [string, string] = [mix('primary', 15), 'var(--color-primary)'];
  const purple: [string, string] = [mix('accent', 15), 'var(--color-accent)'];
  const users = svg(<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>);
  const pencil = svg(<><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></>);
  const file = svg(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></>);
  const panels = svg(<><rect x="3" y="3" width="7" height="9" /><rect x="14" y="3" width="7" height="5" /><rect x="14" y="12" width="7" height="9" /><rect x="3" y="16" width="7" height="5" /></>);

  return [
    {
      id: 'contest', color: 'red', title: 'Quản Trị Cuộc Thi & Kỳ Thi',
      icon: svg(<><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></>, 16),
      cards: [
        ...ongoing.map(liveCard),
        {
          keywords: 'contests portal danh sach cuoc thi tao ky thi tat ca contest admin', tint: red,
          icon: svg(<><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>),
          title: 'Cổng Quản Trị Cuộc Thi', badge: ['Tất Cả', 'gray'],
          desc: 'Danh sách toàn bộ các cuộc thi đã tổ chức, đang diễn ra hoặc sắp tới. Quản lý trạng thái, chế độ tính Rating và đóng mở cổng thi.',
          links: [['Tất cả kỳ thi', '/admin/contests'], ['+ Tạo kỳ thi mới', '/admin/contests/create'], ['Quản lý cấu hình', '/admin/contests/manage']],
          footer: '/admin/contests', action: ['Mở Cổng →', '/admin/contests'],
        },
        {
          keywords: 'bot chong gian lan anti cheat dao van ma nguon kiem tra bai nop khieu nai', tint: [mix('primary', 16), 'var(--color-primary)'],
          icon: svg(<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>, 24, 2),
          title: 'Bot Chống Gian Lận', badge: ['Kỳ thi', 'blue'],
          desc: 'Chọn kỳ thi để xem lượt quét mã nguồn, cặp bài nghi vấn, bằng chứng và kháng nghị. Bot chỉ gợi ý để quản trị viên xem xét.',
          footer: 'Quét và kiểm tra bài nộp', action: ['Mở Bot →', '/admin/anti-cheat'],
        },
        {
          keywords: 'tao cuoc thi moi create contest icpc oi setup', tint: green,
          icon: svg(<><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></>),
          title: 'Tạo Cuộc Thi Mới', badge: ['Tạo Mới', 'green'],
          desc: 'Khởi tạo kỳ thi lập trình mới, đặt thời gian bắt đầu/kết thúc, chọn thể thức chấm điểm (ICPC hoặc OI scoring), mã bảo mật thi đấu.',
          footer: 'Khởi tạo contest', action: ['Thiết lập ngay →', '/admin/contests/create'],
        },
        {
          keywords: 'scoreboard freeze dong bang bang diem rank standing ket qua', tint: amber,
          icon: svg(<><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></>),
          title: 'Bảng Xếp Hạng & Freeze', badge: ['Scoreboard', 'amber'],
          desc: 'Xem bảng xếp hạng ma trận trực tiếp, bật/tắt đóng băng trước lễ bế mạc và xuất file báo cáo kết quả thi đấu (CSV/Excel).',
          footer: 'Giám sát xếp hạng', action: ['Xem bảng điểm →', '/admin/contests'],
        },
      ],
    },
    {
      id: 'organization', color: 'purple', title: 'Quản Trị Tổ Chức & CLB (Organizations)',
      icon: svg(<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />, 16),
      cards: [
        {
          variant: 'featured-purple', keywords: 'to chuc organization clb truong hoc admin settings thanh vien role cuoc thi', tint: [mix('accent', 20), 'var(--color-accent)'],
          icon: users, title: 'Bảng Quản Trị Tổ Chức', badge: ['Chuyên Sâu', 'purple'],
          desc: 'Bảng điều khiển quản trị toàn diện cho tổ chức: Cấu hình thông tin, duyệt thành viên, phân quyền vai trò (Admin/Manager), cuộc thi và bài tập nội bộ.',
          select: org.select,
          links: [['Thành viên', orgLink('members')], ['Cuộc thi nội bộ', orgLink('contests')], ['Phân vai trò', orgLink('roles')]],
          footer: org.status, action: ['Vào Quản Trị Tổ Chức →', orgLink('index')],
        },
        {
          keywords: 'danh sach to chuc quan ly clb truong hoc organizations list', tint: purple,
          icon: svg(<><path d="M3 21h18" /><path d="M5 21V7l8-4v18" /><path d="M19 21V11l-6-4" /><line x1="9" y1="9" x2="9" y2="9.01" /><line x1="9" y1="13" x2="9" y2="13.01" /><line x1="9" y1="17" x2="9" y2="17.01" /></>),
          title: 'Quản Lý Danh Sách Tổ Chức', badge: ['Hệ Thống', 'gray'],
          desc: 'Duyệt và kiểm duyệt các tổ chức, trường học, CLB đăng ký trên sàn CodeProOJ. Khóa hoặc chỉnh sửa trạng thái hoạt động.',
          footer: '/admin/organizations', action: ['Xem danh sách →', '/admin/organizations'],
        },
        {
          keywords: 'tao to chuc moi create organization clb trường học thêm', tint: green,
          icon: svg(<><polygon points="12 2 19 8.5 12 15 5 8.5 12 2" /><line x1="12" y1="22" x2="12" y2="15.5" /><polyline points="22 8.5 12 15.5 2 8.5" /></>),
          title: 'Tạo Tổ Chức Mới', badge: ['Tạo Mới', 'green'],
          desc: 'Khởi tạo không gian tổ chức mới cho các trường THPT Chuyên, Đại học hoặc Câu lạc bộ Tin học. Chỉ định Chủ sở hữu (Owner).',
          footer: 'Tạo mới tổ chức', action: ['Khởi tạo ngay →', '/admin/organizations/create'],
        },
      ],
    },
    {
      id: 'problem', color: 'blue', title: 'Kho Bài Tập & Bộ Testcase (Problems & Tests)',
      icon: svg(<><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></>, 16),
      cards: [
        {
          variant: 'featured-blue', keywords: 'bai tap problem de thi kho bai testcase tag difficulty', tint: [mix('primary', 20), 'var(--color-primary)'],
          icon: svg(<><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></>),
          title: 'Quản Lý Kho Bài Tập', badge: ['Toàn Sàn', 'blue'],
          desc: 'Quản lý ngân hàng đề bài lập trình, phân loại độ khó, gắn nhãn thuật toán (DP, Graph, Math, Greedy), cấu hình điểm và quyền truy cập.',
          links: [['Danh sách bài tập', '/admin/problems'], ['+ Soạn bài mới', '/admin/problems/create'], ['Nhập / Xuất bài', '/admin/problems/import']],
          footer: '/admin/problems', action: ['Mở Kho Bài →', '/admin/problems'],
        },
        {
          keywords: 'tao bai tap moi problem creator markdown latex soan de', tint: green,
          icon: pencil, title: 'Soạn Thảo Bài Tập Mới', badge: ['Trình Soạn Thảo', 'green'],
          desc: 'Trình soạn thảo đề bài chuẩn Markdown hỗ trợ công thức Toán học KaTeX / LaTeX, giới hạn thời gian (Time Limit) và bộ nhớ (Memory Limit).',
          footer: 'Soạn đề bài', action: ['Soạn ngay →', '/admin/problems/create'],
        },
        {
          keywords: 'testcase checker validator special judge testlib loi giai test', tint: amber,
          icon: file, title: 'Bộ Test, Checker & Validator', badge: ['Kiểm Thử', 'amber'],
          desc: 'Upload bộ test nén zip, cấu hình điểm từng subtask, viết mã chấm đặc biệt (Special Judge / testlib.h), bộ sinh test và lời giải chuẩn.',
          footer: 'Quản lý testcases', action: ['Cấu hình test →', '/admin/problems'],
        },
      ],
    },
    {
      id: 'system', color: 'emerald', title: 'Máy Chấm & Vận Hành Hệ Thống (Judge & System)',
      icon: svg(<><rect x="2" y="2" width="20" height="8" rx="2" ry="2" /><rect x="2" y="14" width="20" height="8" rx="2" ry="2" /><line x1="6" y1="6" x2="6.01" y2="6" /><line x1="6" y1="18" x2="6.01" y2="18" /></>, 16),
      cards: [
        {
          variant: 'featured-emerald', keywords: 'judge server cluster may cham worker queue hang doi port 9999 cpu ram sandbox', tint: ['rgba(16, 185, 129, 0.2)', 'var(--color-success)'],
          icon: svg(<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />),
          title: 'Cụm Máy Chấm (Judge Cluster)', badge: ['Port 9999', 'green'],
          desc: 'Giám sát các nút worker chấm bài thời gian thực, tài nguyên CPU, RAM, dung lượng bộ nhớ đệm và tiến độ xử lý hàng đợi nộp bài.',
          links: [['Giám sát Nodes', '/admin/judge'], ['Hàng đợi chấm', '/admin/judge/queue'], ['Log Sandbox', '/admin/judge/logs']],
          footer: 'Judge Server Health', action: ['Xem Cụm Máy Chấm →', '/admin/judge'],
        },
        {
          keywords: 'dashboard he thong admin tong quan thong ke he thong metrics', tint: blue,
          icon: panels, title: 'Bảng Tổng Quan Hệ Thống', badge: ['Admin Portal', 'blue'],
          desc: 'Bảng chỉ số đo lường toàn diện: Thống kê số lượng người dùng, biểu đồ nộp bài hàng ngày, tỉ lệ chấp nhận AC và các cảnh báo hệ thống.',
          footer: '/admin/dashboard', action: ['Xem Dashboard →', '/admin/dashboard'],
        },
        {
          keywords: 'cai dat he thong bao tri settings maintenance cache redis banner thong bao', tint: red,
          icon: svg(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></>),
          title: 'Cấu Hình & Bảo Trì', badge: ['Bảo Mật', 'red'],
          desc: 'Bật/tắt chế độ bảo trì hệ thống, thiết lập banner thông báo toàn sàn, dọn dẹp bộ nhớ đệm cache và cấu hình thông số máy chủ.',
          footer: '/admin/settings', action: ['Vào Cấu Hình →', '/admin/settings'],
        },
        {
          keywords: 'bao mat waf chong ddos anti bot anti-dos ip jail whitelist', tint: purple,
          icon: svg(<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />),
          title: 'Bảo Mật & Chống DDoS (WAF)', badge: ['Phòng Thủ', 'purple'],
          desc: 'Theo dõi hệ thống tường lửa ứng dụng (WAF v2.4), quản lý danh sách IP bị khóa (Jail), cấu hình Whitelist và bảo vệ chống tấn công Bot.',
          footer: 'WAF Engine', action: ['Xem Tường Lửa →', '/admin/security'],
        },
      ],
    },
    {
      id: 'user-sub', color: 'amber', title: 'Người Dùng, Phân Quyền & Bài Nộp (Users & Submissions)',
      icon: svg(<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>, 16),
      cards: [
        {
          keywords: 'nguoi dung user quan ly tai khoan rating ban khoa tai khoan phan quyen', tint: blue,
          icon: svg(<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>),
          title: 'Quản Lý Người Dùng', badge: ['Tài Khoản', 'blue'],
          desc: 'Danh sách tài khoản đăng ký, điểm số xếp hạng Rating, lịch sử thi đấu và xử lý mở/khóa tài khoản vi phạm.',
          links: [['Danh sách thành viên', '/admin/users'], ['Cấp quyền vai trò', '/admin/users/roles'], ['Xử lý vi phạm', '/admin/users/ban']],
          footer: '/admin/users', action: ['Quản lý User →', '/admin/users'],
        },
        {
          keywords: 'bai nop submissions lich su submission ac wa tle ma nguon code', tint: green,
          icon: file, title: 'Lịch Sử Bài Nộp Toàn Hệ Thống', badge: ['Trực Tiếp', 'green'],
          desc: 'Theo dõi tất cả bài nộp của thí sinh theo thời gian thực. Kiểm tra mã nguồn, log chi tiết từng testcase (AC, WA, TLE, MLE, RTE).',
          footer: '/admin/submissions', action: ['Xem Bài Nộp →', '/admin/submissions'],
        },
        {
          keywords: 'cham lai rejudge hang loat submission problem contest re-judge', tint: amber,
          icon: svg(<><polyline points="1 4 1 10 7 10" /><polyline points="23 20 23 14 17 14" /><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" /></>),
          title: 'Trung Tâm Chấm Lại (Rejudge)', badge: ['Rejudge Center', 'amber'],
          desc: 'Công cụ chấm lại theo Submission ID, chấm lại toàn bộ một bài tập sau khi chỉnh sửa test hoặc chấm lại toàn bộ bài thi trong kỳ thi.',
          footer: 'Tự động xếp hàng chấm', action: ['Vào Rejudge →', '/admin/judge/rejudge'],
        },
        {
          keywords: 'blog tin tuc bai viet thong bao truyen thong media editorial', tint: purple,
          icon: pencil, title: 'Quản Lý Blog & Tin Tức', badge: ['Truyền Thông', 'purple'],
          desc: 'Đăng bài viết chia sẻ thuật toán, công bố kết quả thi đấu, lời giải mẫu và tin tức hoạt động lập trình trên CodeProOJ.',
          footer: '/admin/blogs', action: ['Quản lý Blog →', '/admin/blogs'],
        },
      ],
    },
  ];
}

function matches(card: CardData, query: string): boolean {
  const texts = [card.title, card.badge[0], card.desc, card.footer, card.action[0], ...(card.links || []).map(link => link[0])];
  // Both languages, so the search finds what is on screen.
  return [card.keywords, ...texts, ...texts.map(text => t(text))].join('\n').toLowerCase().includes(query);
}

function Card({ card }: { card: CardData }) {
  return (
    <div className={`admin-card${card.variant ? ` ${card.variant}` : ''}`} data-keywords={card.keywords}>
      <div className="card-top">
        <div className="card-icon" style={{ background: card.tint[0], color: card.tint[1] }}>{card.icon}</div>
        <div className="card-info">
          <div className="card-title-row">
            <div className="card-title" translate={card.userTitle ? 'no' : undefined}>{card.title}</div>
            <span className={`card-badge badge-${card.badge[1]}`}>{card.badge[0]}</span>
          </div>
          <p className="card-desc">{card.desc}</p>
        </div>
      </div>
      {card.links && (
        <div className="card-sublinks">
          {card.select}
          {card.links.map(([label, href]) => <a key={label} href={href} className="sublink-pill">{label}</a>)}
        </div>
      )}
      <div className="card-footer">
        <span>{card.footer}</span>
        <a href={card.action[1]} className="card-link-arrow">{card.action[0]}</a>
      </div>
    </div>
  );
}

const DIVIDER = { borderLeft: '1px solid var(--color-border)', paddingLeft: '1rem' };
const MUTED = { color: 'var(--color-text-muted)' };

function PulseStatus() {
  const judge = useApi('/api/v1/admin/judge/health');
  const system = useApi<{ data: { maintenance_mode?: boolean } }>('/api/v2/admin/system');
  const waf = useApi<{ data: { mode: string } }>('/api/v2/admin/security/stats');
  const [text, dot, color] = judge.loading ? ['ĐANG KIỂM TRA', 'var(--color-text-muted)', 'var(--color-text-muted)']
    : !judge.error ? ['ONLINE', 'var(--color-success)', 'var(--color-success)']
      : [judge.error.status === 0 ? 'MẤT KẾT NỐI' : 'KHÔNG SẴN SÀNG', 'var(--color-danger)', 'var(--color-danger)'];
  const mode = waf.data?.data.mode;

  return (
    <div className="hub-pulse-status">
      <div className="status-item" role="status">
        <span className="status-badge-online" style={{ background: dot }} />
        <span style={MUTED}>Judge Server:</span>
        <strong style={{ color }}>{text}</strong>
      </div>
      {system.data && (
        <div className="status-item" style={DIVIDER}>
          <span style={MUTED}>Chế độ:</span>
          <strong style={{ color: 'var(--color-primary)' }}>{system.data.data.maintenance_mode ? 'BẢO TRÌ' : 'VẬN HÀNH (LIVE)'}</strong>
        </div>
      )}
      {mode && (
        <div className="status-item" style={DIVIDER}>
          <span style={MUTED}>Bảo mật:</span>
          <strong style={{ color: 'var(--color-accent)' }}>{`WAF: ${WAF_MODES[mode] || mode}`}</strong>
        </div>
      )}
    </div>
  );
}

function Hub() {
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState('');
  const contests = useApi<{ data: { objects: Ongoing[] } }>('/api/v2/contests?all=1', ['contests']);
  const orgs = useApi<{ data: Org[] }>('/api/v1/organizations/');

  const list = Array.isArray(orgs.data?.data) ? orgs.data.data.filter(org => org.can_manage === true) : [];
  const slug = picked || list[0]?.slug || '';
  const placeholder = orgs.error ? 'Không tải được danh sách tổ chức' : orgs.data ? 'Chưa có tổ chức có thể quản trị' : 'Đang tải tổ chức...';
  const select = (
    <select aria-label="Chọn tổ chức để quản trị" value={slug} disabled={!list.length} onChange={event => setPicked(event.target.value)}
      style={{ width: '100%', padding: '.55rem .7rem', border: '1px solid var(--color-border)', borderRadius: 8, background: 'var(--color-bg-secondary)', color: 'var(--color-text)' }}>
      {list.length ? list.map(org => <option key={org.slug} value={org.slug} translate="no">{org.name}</option>) : <option value="">{placeholder}</option>}
    </select>
  );
  const status = slug ? `Slug: ${slug}` : orgs.error ? 'Vui lòng thử lại' : orgs.data ? 'Xem danh sách tổ chức' : 'Đang tải tổ chức...';

  const query = search.trim().toLowerCase();
  const ongoing = (contests.data?.data.objects || []).filter(contest => contest.status === 'ongoing');
  const visible = sections(ongoing, { select, slug, status })
    .map(section => ({ ...section, cards: section.cards.filter(card => !query || matches(card, query)) }))
    .filter(section => section.cards.length);

  return (
    <>
      <header className="hub-header">
        <div className="hub-header-container">
          <div className="hub-top-row">
            <div className="hub-badge-wrap">
              <span className="hub-badge-dot" />
              <span>Khu Vực Quản Trị Hệ Thống</span>
            </div>
            <div className="hub-actions">
              <a href="/admin/dashboard" className="btn-hub-nav btn-hub-secondary">
                {svg(<><rect x="3" y="3" width="7" height="9" /><rect x="14" y="3" width="7" height="5" /><rect x="14" y="12" width="7" height="9" /><rect x="3" y="16" width="7" height="5" /></>, 15)}
                <span>Tổng Quan Hệ Thống</span>
              </a>
              <a href="/" className="btn-hub-nav btn-hub-secondary">
                {svg(<><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>, 15)}
                <span>Về Trang Chủ</span>
              </a>
              <button type="button" onClick={logout} className="btn-hub-nav btn-hub-primary" style={{ background: '#b91c1c', borderColor: '#ef4444' }}>
                {svg(<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>, 15)}
                <span>Đăng Xuất</span>
              </button>
            </div>
          </div>

          <div className="hub-title-block">
            <h1>
              <div className="hub-title-icon">
                {svg(<><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></>, 22, 2.5)}
              </div>
              <span>Menu Quản Trị Hệ Thống CodeProOJ</span>
            </h1>
            <p>Trung tâm điều hành và lối tắt truy cập toàn bộ các phân hệ quản trị: Cuộc thi, Tổ chức & CLB, Kho bài tập, Người dùng & Phân quyền, Cụm máy chấm và Nhật ký hệ thống.</p>
          </div>

          <div className="hub-search-strip">
            <div className="search-input-box">
              {svg(<><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>, 18, 2)}
              <input type="text" aria-label="Tìm kiếm nhanh trang quản trị" autoFocus value={search} onChange={event => setSearch(event.target.value)}
                placeholder="Tìm kiếm nhanh trang quản trị (gõ 'contest', 'tổ chức', 'testcase', 'máy chấm', 'rejudge', 'thí sinh'...)" />
            </div>
            <PulseStatus />
          </div>
        </div>
      </header>

      <main className="hub-body">
        {contests.error && <p role="alert" style={{ color: 'var(--color-danger)' }}>{`⚠ ${contests.error.message}`}</p>}
        {visible.map(section => (
          <section key={section.id} className="hub-section" data-section={section.id}>
            <div className="hub-section-hdr">
              <div className="hub-section-title">
                <div className={`hub-section-icon section-icon-${section.color}`}>{section.icon}</div>
                <span>{section.title}</span>
              </div>
              <span className="hub-section-count">{`${section.cards.length} Phân hệ`}</span>
            </div>
            <div className="hub-grid">
              {section.cards.map(card => <Card key={card.title + card.footer} card={card} />)}
            </div>
          </section>
        ))}

        {!visible.length && (
          <div className="no-results" role="status" style={{ display: 'block' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ marginBottom: '1rem', color: 'var(--color-text-dim)' }}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <h3 style={{ color: 'var(--color-text)', margin: '0 0 0.5rem', fontSize: '1.1rem' }}>Không tìm thấy trang quản trị phù hợp</h3>
            <p style={{ margin: 0 }}>Vui lòng thử từ khóa khác như "contest", "tổ chức", "máy chấm", "testcase", "rejudge"...</p>
          </div>
        )}
      </main>
    </>
  );
}

export default function AdminMenu() {
  return <AdminGuard>{user => <><Navbar verifiedUser={user} /><Hub /></>}</AdminGuard>;
}

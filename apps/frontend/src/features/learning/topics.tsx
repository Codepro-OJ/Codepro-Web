import type { CSSProperties, ReactNode } from 'react';
import { Icon } from '@/components/Icon';

export type Category = 'intro' | 'cpp' | 'ds' | 'graph' | 'dp';

export interface Topic {
  key: string;
  level: string;
  levelClass: string;
  levelStyle?: CSSProperties;
  meta: string;
  name: string;
  summary: ReactNode;
  footer: ReactNode;
  link?: string;
}

export interface Section {
  cat: Category;
  title: string;
  description?: string;
  icon: ReactNode;
  iconStyle: CSSProperties;
  topics: Topic[];
}

export const CATEGORIES: [Category | 'all', string][] = [
  ['all', 'Tất cả chuyên đề'], ['intro', 'Giới thiệu & Hướng dẫn'], ['cpp', 'C++ & STL'],
  ['ds', 'Cấu trúc dữ liệu'], ['graph', 'Đồ thị (Graph)'], ['dp', 'Quy hoạch động (DP)'],
];

const intro = (key: string, level: string, levelClass: string, levelStyle: CSSProperties | undefined, meta: string, name: string, summary: ReactNode, footer: string): Topic =>
  ({ key, level, levelClass, levelStyle, meta, name, summary, footer, link: 'Xem thêm' });
const topic = (key: string, level: string, levelClass: string, meta: string, name: string, summary: string, footer: ReactNode): Topic =>
  ({ key, level, levelClass, meta, name, summary, footer });

/** Functions, not constants: the text is translated when the elements are created. */
export const getSections = (): Section[] => [
  {
    cat: 'intro', title: 'Giới Thiệu Nền Tảng CodeProOJ & Hướng Dẫn Sử Dụng',
    description: 'Tổng quan về hệ thống chấm bài tự động, quy trình luyện tập, thể thức thi đấu và các quy chuẩn nộp bài.',
    iconStyle: { background: 'rgba(220, 38, 38, 0.15)', color: 'var(--color-danger)' },
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>,
    topics: [
      intro('about_oj', 'Tổng quan', 'level-medium', { background: 'rgba(220,38,38,0.15)', color: 'var(--color-danger)' }, 'Online Judge v2.4',
        'CodeProOJ là gì? Sứ mệnh & Tính năng cốt lõi',
        'Nền tảng thi đấu lập trình trực tuyến và luyện tập thuật toán chuẩn Olympic Tin học và ICPC. Khám phá hệ thống máy chấm, kỳ thi trực tiếp và mô hình tổ chức trường học / CLB.',
        'Đọc giới thiệu chi tiết'),
      intro('guide_steps', 'Người mới', 'level-easy', undefined, '5 Bước cơ bản', 'Quy trình 5 bước luyện tập & thi đấu trên CodeProOJ',
        'Từ tạo tài khoản, tra cứu bài tập theo chủ đề, viết code kiểm thử, nộp bài nhận kết quả theo từng testcase đến tham gia tranh tài trên bảng xếp hạng kỳ thi.',
        'Hướng dẫn từng bước'),
      intro('verdicts_explained', 'Quy chuẩn', 'level-hard', { background: 'rgba(245,158,11,0.15)', color: 'var(--color-warning)' }, 'AC, WA, TLE, MLE, RTE, CE',
        'Ý nghĩa các trạng thái chấm bài (Verdict Cheatsheet)',
        'Giải thích tường tận ý nghĩa các kết quả máy chấm trả về: Đúng (AC), Sai đáp án (WA), Quá thời gian (TLE), Tràn bộ nhớ (MLE), Lỗi thực thi (RTE) và cách khắc phục.',
        'Bảng tra cứu kết quả'),
      intro('cpp_best_practices', 'Kinh nghiệm', 'level-expert', { background: 'color-mix(in srgb, var(--color-accent) 15%, transparent)', color: 'var(--color-accent)' }, 'Tối ưu vào/ra C++',
        'Mẹo viết code C++ chuẩn thi đấu & Tối ưu Fast I/O',
        <>Cách cấu hình template đọc dữ liệu nhanh với <code>std::ios::sync_with_stdio(false)</code>, tránh lỗi TLE/RTE, quy chuẩn Sandbox an toàn và những điều cấm kỵ khi nộp bài.</>,
        'Code mẫu & Lưu ý'),
      intro('contest_formats', 'Quy chế', 'level-medium', undefined, 'ICPC & IOI / Subtask', 'Thể thức thi đấu, Penalty & Đóng băng bảng điểm',
        'Tìm hiểu cách tính điểm theo thể thức ICPC (thời gian phạt) và IOI-style (điểm thành phần từng subtask), quy chế đóng băng bảng xếp hạng (Freeze) trong 60 phút cuối.',
        'Tìm hiểu thể thức'),
      intro('org_feature', 'Cộng đồng', 'level-easy', { background: 'rgba(6,182,212,0.15)', color: 'var(--color-primary)' }, 'Trường học & CLB',
        'Mô hình Tổ chức: Dành cho Trường học & CLB Tin học',
        'Hướng dẫn tham gia hoặc khởi tạo Tổ chức độc lập: quản lý thành viên, tạo kỳ thi riêng và ngân hàng bài tập nội bộ phục vụ bồi dưỡng học sinh giỏi.',
        'Khám phá Tổ chức'),
    ],
  },
  {
    cat: 'cpp', title: 'Lập trình C++ & Thư viện STL', icon: <Icon name="bolt" />,
    iconStyle: { background: 'color-mix(in srgb, var(--color-primary) 15%, transparent)', color: 'var(--color-primary)' },
    topics: [
      topic('cpp_stl', 'Cơ bản', 'level-easy', 'Độ phức tạp O(1) - O(log N)', 'Thư viện chuẩn C++ STL toàn tập',
        'Làm chủ vector, pair, set, map, unordered_map, priority_queue và các hàm thuật toán sort, lower_bound, upper_bound.',
        <>Bài tập liên quan: <strong translate="no">APLUS, SUMA</strong></>),
      topic('bin_search', 'Cơ bản', 'level-easy', 'O(log N)', 'Tìm kiếm nhị phân & Chặt nhị phân kết quả',
        'Kỹ thuật tìm kiếm nhị phân trên mảng đã sắp xếp và ứng dụng chặt nhị phân tìm kiếm nghiệm tối ưu (Binary Search on Answer).', 'Ứng dụng: Tối ưu tìm kiếm'),
      topic('two_pointers', 'Trung bình', 'level-medium', 'O(N)', 'Kỹ thuật Hai con trỏ & Cửa sổ trượt (Sliding Window)',
        'Tối ưu độ phức tạp từ O(N^2) về O(N) cho các bài toán xử lý mảng con liên tiếp, tổng lớn nhất, đếm phần tử thỏa mãn điều kiện.', 'Ứng dụng: Dãy con liên tiếp'),
    ],
  },
  {
    cat: 'ds', title: 'Cấu trúc dữ liệu (Data Structures)', icon: <Icon name="tree" />,
    iconStyle: { background: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-success)' },
    topics: [
      // The old card also listed RMQ, which is not a problem in the archive.
      topic('segtree', 'Nâng cao', 'level-hard', 'O(log N) / truy vấn', 'Cây phân đoạn (Segment Tree & Lazy Propagation)',
        'Cấu trúc dữ liệu kinh điển giải quyết bài toán cập nhật giá trị đoạn và truy vấn tổng, min/max trên đoạn trong O(log N).',
        <>Bài tập: <strong translate="no">TREE</strong></>),
      topic('fenwick', 'Trung bình', 'level-medium', 'O(log N)', 'Cây chỉ số nhị phân (Binary Indexed Tree / Fenwick Tree)',
        'Cấu trúc siêu ngắn gọn, tiết kiệm bộ nhớ, hỗ trợ cập nhật điểm và truy vấn tiền tố (Prefix Sum) cực kỳ nhanh chóng.', 'Code 10 dòng C++'),
      topic('dsu', 'Trung bình', 'level-medium', 'O(alpha(N)) ~ O(1)', 'Disjoint Set Union (DSU)',
        'Cấu trúc các tập hợp rời nhau với kỹ thuật nén đường đi (Path Compression) và gộp theo kích thước (Union by Rank).', 'Dùng cho Kruskal & Đồ thị'),
    ],
  },
  {
    cat: 'dp', title: 'Quy hoạch động (Dynamic Programming)', icon: <Icon name="puzzle" />,
    iconStyle: { background: 'rgba(245, 158, 11, 0.15)', color: 'var(--color-warning)' },
    topics: [
      topic('knapsack', 'Cơ bản - TB', 'level-medium', 'O(N * W)', 'Bài toán cái túi (0/1 Knapsack & Unbounded)',
        'Nền tảng của tư duy quy hoạch động: định nghĩa mảng trạng thái, công thức truy hồi và kỹ thuật tối ưu mảng 1 chiều.',
        <>Bài tập: <strong translate="no">KNAPSACK</strong></>),
      topic('lis', 'Trung bình', 'level-medium', 'O(N log N)', 'Dãy con tăng dài nhất (Longest Increasing Subsequence - LIS)',
        'Từ lời giải O(N^2) cơ bản đến phương pháp tối ưu O(N log N) kết hợp tìm kiếm nhị phân hoặc Fenwick Tree.', 'Thuật toán kinh điển'),
      topic('bitmask_dp', 'Nâng cao', 'level-hard', 'O(2^N * N)', 'Quy hoạch động trạng thái (Bitmask DP)',
        'Sử dụng biểu diễn nhị phân để lưu trữ trạng thái tập hợp con trong các bài toán Người du lịch (TSP) và phân công công việc.', 'Chuẩn thi HSG Quốc gia'),
    ],
  },
  {
    cat: 'graph', title: 'Lý thuyết đồ thị (Graph Theory)', icon: <Icon name="globe" />,
    iconStyle: { background: 'color-mix(in srgb, var(--color-accent) 15%, transparent)', color: 'var(--color-accent)' },
    topics: [
      // The old card listed GRAPH and DIJKSTRA, which are not problems in the archive.
      topic('dijkstra', 'Trung bình', 'level-medium', 'O(E log V)', 'Đường đi ngắn nhất với thuật toán Dijkstra',
        'Tìm đường đi ngắn nhất từ một đỉnh nguồn trên đồ thị có trọng số không âm kết hợp hàng đợi ưu tiên (priority_queue).', ''),
      topic('mst', 'Trung bình', 'level-medium', 'O(E log E)', 'Cây khung nhỏ nhất (Kruskal & Prim)',
        'Tìm tập cạnh có tổng trọng số nhỏ nhất liên thông toàn bộ các đỉnh của đồ thị kết hợp cấu trúc DSU.', 'Thuật toán tham lam'),
      topic('lca', 'Nâng cao', 'level-hard', 'O(log N) / truy vấn', 'Tổ tiên chung gần nhất (Lowest Common Ancestor - LCA)',
        'Kỹ thuật nhảy nhị phân (Binary Lifting) tìm tổ tiên chung gần nhất và khoảng cách giữa 2 đỉnh bất kỳ trên cây.', 'Cấu trúc cây chuyên sâu'),
    ],
  },
];

const cell: CSSProperties = { padding: '8px 12px' };
const VERDICT_ROWS: [string, string, string, string][] = [
  ['AC', 'var(--color-success)', 'Accepted', 'Bài giải chính xác 100%, chạy đúng thời gian và bộ nhớ. Chúc mừng bạn!'],
  ['WA', 'var(--color-danger)', 'Wrong Answer', 'Kết quả in ra sai khác so với đáp án chuẩn. Kiểm tra lại thuật toán, các trường hợp biên (corner cases).'],
  ['TLE', 'var(--color-warning)', 'Time Limit Exceeded', 'Chương trình chạy quá thời gian giới hạn (thường 1.0s). Cần tối ưu độ phức tạp thời gian thuật toán từ O(N²) xuống O(N log N) hoặc thêm Fast I/O.'],
  ['MLE', 'var(--color-warning)', 'Memory Limit Exceeded', 'Chương trình ngốn quá nhiều RAM cho phép (thường 256MB). Giảm kích thước mảng tĩnh hoặc giải phóng bộ nhớ thừa.'],
  ['RTE', 'var(--color-accent)', 'Runtime Error', 'Chương trình dừng đột ngột: do truy cập ngoài biên mảng (Index Out of Bounds), chia cho 0 (Divide by Zero), hoặc đệ quy quá sâu gây tràn Stack.'],
  ['CE', 'var(--color-text-muted)', 'Compilation Error', 'Lỗi cú pháp không thể biên dịch. Bấm vào chi tiết bài nộp để xem log thông báo lỗi từ trình biên dịch g++.'],
];

const Code = ({ children }: { children: string }) => <div className="code-preview" translate="no" style={{ whiteSpace: 'pre' }}>{children}</div>;

/** Article text shown in the reader; topics without an entry show FALLBACK. */
export const getDetails = (): Record<string, { title: string; badge: string; content: ReactNode }> => ({
  about_oj: {
    title: 'Giới thiệu nền tảng CodeProOJ', badge: 'Tổng quan • Online Judge',
    content: <>
      <p><strong>CodeProOJ</strong> là hệ thống chấm bài lập trình thi đấu trực tuyến (Online Judge), lấy cảm hứng từ các nền tảng thi đấu như Codeforces và ClueOJ. Hệ thống phục vụ học sinh chuyên Tin, sinh viên và cộng đồng yêu thích thuật toán trên toàn quốc.</p>
      <h4>Các tính năng cốt lõi:</h4>
      <ul>
        <li><strong>Máy chấm tự động thời gian thực (Judge Server):</strong> Đánh giá mã nguồn trong môi trường Sandbox cô lập an toàn, đo lường chính xác thời gian chạy (Time Limit) và dung lượng RAM (Memory Limit).</li>
        <li><strong>Hỗ trợ đa ngôn ngữ:</strong> C++17/20, Python 3, Java, Pascal/FreePascal... với trình biên dịch cập nhật mới nhất.</li>
        <li><strong>Đa dạng thể thức kỳ thi:</strong> Hỗ trợ thể thức ICPC (xếp hạng theo số bài AC và thời gian phạt Penalty) và thể thức IOI-style (chấm điểm chi tiết theo từng Subtask/Testcase).</li>
        <li><strong>Mô hình Tổ chức (Organizations):</strong> Cho phép các trường THPT Chuyên, trường Đại học và Câu lạc bộ Tin học tạo không gian học tập riêng, quản lý thành viên và tổ chức các kỳ thi nội bộ.</li>
        <li><strong>Hệ thống Elo Rating phân cấp:</strong> Xếp hạng trực quan qua các cấp bậc Newbie, Pupil, Specialist, Candidate Master, Master, Grandmaster cùng biểu đồ biến động lịch sử chi tiết.</li>
      </ul>
    </>,
  },
  guide_steps: {
    title: 'Quy trình 5 bước luyện tập & thi đấu', badge: 'Hướng dẫn • Người mới bắt đầu',
    content: <>
      <p>Để bắt đầu luyện tập và thi đấu hiệu quả trên CodeProOJ, bạn chỉ cần thực hiện 5 bước đơn giản sau:</p>
      <ol style={{ paddingLeft: '1.25rem', lineHeight: 1.8 }}>
        <li><strong>Bước 1 - Đăng ký tài khoản:</strong> Tạo tài khoản tại trang Đăng ký, cập nhật ảnh đại diện và tham gia vào Tổ chức của trường/CLB bạn đang theo học.</li>
        <li><strong>Bước 2 - Lựa chọn bài tập phù hợp:</strong> Vào mục <em>Bài tập</em>, sử dụng bộ lọc để chọn mức độ khó (Dễ, Trung bình, Khó) hoặc chủ đề thuật toán (DP, Graph, Greedy, Cấu trúc dữ liệu).</li>
        <li><strong>Bước 3 - Viết code &amp; Kiểm thử mẫu:</strong> Đọc kỹ đề bài, quy cách dữ liệu đầu vào (Input) và đầu ra (Output). Kiểm tra với các test ví dụ trước khi nộp.</li>
        <li><strong>Bước 4 - Nộp bài (Submit Code):</strong> Chọn đúng ngôn ngữ biên dịch (khuyên dùng C++20), dán mã nguồn và nhấn nút Nộp bài. Hệ thống sẽ trả kết quả chi tiết từng testcase sau vài giây.</li>
        <li><strong>Bước 5 - Tham gia Cuộc thi (Contest):</strong> Theo dõi lịch các kỳ thi sắp diễn ra trên trang Cuộc thi, đăng ký và tranh tài trực tiếp cùng hàng trăm thí sinh khác để thăng hạng Rating.</li>
      </ol>
    </>,
  },
  verdicts_explained: {
    title: 'Ý nghĩa các trạng thái chấm bài (Verdicts)', badge: 'Quy chuẩn • Trạng thái máy chấm',
    content: <>
      <p>Khi bạn nộp bài, hệ thống Sandbox sẽ biên dịch và chạy thử chương trình của bạn trên toàn bộ các testcase bí mật. Dưới đây là ý nghĩa các kết quả máy chấm trả về:</p>
      <table style={{ width: '100%', borderCollapse: 'collapse', margin: '1rem 0', fontSize: '0.9rem' }}>
        <thead>
          <tr style={{ background: 'var(--color-card)', borderBottom: '1px solid var(--color-border)' }}>
            <th style={{ ...cell, textAlign: 'left' }}>Ký hiệu</th><th style={{ ...cell, textAlign: 'left' }}>Tên trạng thái</th><th style={{ ...cell, textAlign: 'left' }}>Ý nghĩa &amp; Cách khắc phục</th>
          </tr>
        </thead>
        <tbody>
          {VERDICT_ROWS.map(([code, color, name, text], index) => (
            <tr key={code} style={index < VERDICT_ROWS.length - 1 ? { borderBottom: '1px solid var(--color-border-subtle)' } : undefined}>
              <td style={{ ...cell, color, fontWeight: 'bold' }} translate="no">{code}</td><td style={cell} translate="no">{name}</td><td style={cell}>{text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>,
  },
  cpp_best_practices: {
    title: 'Mẹo viết code C++ chuẩn & Fast I/O', badge: 'Kinh nghiệm • Tối ưu hiệu năng',
    content: <>
      <p>Để tránh bị dính lỗi TLE do thao tác đọc/ghi dữ liệu chậm trong C++, hãy áp dụng ngay cấu trúc template chuẩn dưới đây:</p>
      <Code>{`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    // 1. Tối ưu tốc độ đọc/ghi dữ liệu (Fast I/O)
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    int n;
    if (cin >> n) {
        vector<int> a(n);
        for (int i = 0; i < n; i++) cin >> a[i];

        // 2. Dùng '\\n' thay vì endl để tránh flush bộ đệm liên tục
        cout << a[0] << '\\n';
    }
    return 0;
}`}</Code>
      <h4>Những điều quan trọng cần nhớ:</h4>
      <ul>
        <li><strong>Không in thừa văn bản:</strong> Tuyệt đối không viết <code>{'cout << "Nhap n = ";'}</code> vì máy chấm tự động sẽ so sánh từng ký tự và coi đó là lỗi WA.</li>
        <li><strong>Không dùng lệnh hệ thống:</strong> Không thêm <code>system("pause");</code> hay <code>{'#include <conio.h>'}</code> vì môi trường Linux Sandbox sẽ báo lỗi RTE.</li>
        <li><strong>Hàm main phải trả về 0:</strong> Luôn kết thúc với <code>return 0;</code> để báo hiệu chương trình kết thúc thành công.</li>
      </ul>
    </>,
  },
  contest_formats: {
    title: 'Thể thức thi đấu, Penalty & Freeze', badge: 'Quy chế • Luật thi đấu',
    content: <>
      <p>CodeProOJ hỗ trợ 2 thể thức thi đấu lập trình phổ biến nhất hiện nay:</p>
      <h4>1. Thể thức ICPC:</h4>
      <ul>
        <li>Mỗi bài tập chỉ có 2 trạng thái: Đã giải được (AC) hoặc Chưa giải được.</li>
        <li><strong>Xếp hạng:</strong> Thí sinh giải được nhiều bài hơn sẽ xếp trên. Nếu bằng số bài, thí sinh có tổng thời gian phạt (Penalty) thấp hơn sẽ xếp trên.</li>
        <li><strong>Cách tính Penalty:</strong> Thời điểm nộp bài AC (tính theo phút từ lúc bắt đầu thi) + 20 phút phạt cho mỗi lần nộp sai (WA, TLE, RTE) trước đó.</li>
      </ul>
      <h4>2. Thể thức IOI-style:</h4>
      <ul>
        <li>Bài tập được chia thành nhiều Subtask (ví dụ: Subtask 1: N ≤ 100, Subtask 2: N ≤ 10⁵).</li>
        <li>Điểm của bạn bằng tổng điểm các Subtask bạn vượt qua. Điểm bài thi là điểm cao nhất trong tất cả các lần nộp.</li>
      </ul>
      <h4>3. Cơ chế đóng băng bảng xếp hạng (Freeze Scoreboard):</h4>
      <p>Trong 60 phút cuối của kỳ thi, bảng xếp hạng sẽ được đóng băng. Bạn vẫn nộp bài và nhận kết quả bình thường, nhưng đối thủ sẽ chỉ thấy trạng thái bài nộp đang chờ giải mã (Pending). Kết quả chung cuộc sẽ được hé lộ đầy cảm xúc trong lễ bế mạc!</p>
    </>,
  },
  org_feature: {
    title: 'Mô hình Tổ chức dành cho Trường học & CLB', badge: 'Cộng đồng • Quản trị độc lập',
    content: <>
      <p><strong>Tổ chức (Organization)</strong> trên CodeProOJ là một không gian sinh hoạt học thuật thu nhỏ dành riêng cho các trường THPT Chuyên, các khoa CNTT Đại học và các Câu lạc bộ lập trình.</p>
      <h4>Đặc quyền của Tổ chức:</h4>
      <ul>
        <li><strong>Trang cộng đồng riêng biệt:</strong> Tên định danh slug độc quyền (ví dụ: <code>/organizations/codeprooj</code> hoặc <code>/organizations/ams</code>).</li>
        <li><strong>Quản lý thành viên &amp; phân quyền:</strong> Chủ sở hữu (Owner) có thể phê duyệt thành viên, phân cấp vai trò Quản lý (Manager), Giáo viên (Teacher) và Thành viên (Member).</li>
        <li><strong>Kỳ thi nội bộ:</strong> Tạo các cuộc thi riêng chỉ dành cho học sinh trong trường, đặt mật mã truy cập hoặc phân lịch thi định kỳ.</li>
        <li><strong>Kho bài tập chuyên đề nội bộ:</strong> Xây dựng ngân hàng đề bồi dưỡng đội tuyển tin học độc quyền của nhà trường.</li>
      </ul>
    </>,
  },
  cpp_stl: {
    title: 'Thư viện chuẩn C++ STL toàn tập (Standard Template Library)', badge: 'Cơ bản • O(1) - O(log N)',
    content: <>
      <p>Thư viện chuẩn C++ (STL) là vũ khí quan trọng nhất của mọi lập trình viên Competitive Programming. STL cung cấp các cấu trúc dữ liệu và giải thuật đã được tối ưu hóa tối đa.</p>
      <h4>1. std::vector - Mảng động</h4>
      <p>Hỗ trợ thêm/xóa phần tử ở cuối trong thời gian trung bình O(1), truy xuất ngẫu nhiên O(1).</p>
      <Code>{`vector<int> a;
a.push_back(10);
a.push_back(20);
sort(a.begin(), a.end()); // Sắp xếp tăng dần O(N log N)
for (int x : a) cout << x << " ";`}</Code>
      <h4>2. std::set &amp; std::map - Cây đỏ đen (Red-Black Tree)</h4>
      <p>Lưu trữ các phần tử phân biệt và luôn duy trì thứ tự sắp xếp trong O(log N) cho mỗi thao tác thêm, xóa, tìm kiếm.</p>
      <h4>3. std::priority_queue - Hàng đợi ưu tiên (Heap)</h4>
      <p>Luôn cho phép lấy ra phần tử lớn nhất (hoặc nhỏ nhất) trong O(1) và đẩy phần tử mới trong O(log N). Là nền tảng của thuật toán Dijkstra.</p>
    </>,
  },
  segtree: {
    title: 'Cây phân đoạn (Segment Tree & Lazy Propagation)', badge: 'Nâng cao • O(log N) / truy vấn',
    content: <>
      <p>Segment Tree là một cây nhị phân đầy đủ mà mỗi nút quản lý một đoạn con [L, R] của mảng. Nút gốc quản lý toàn bộ đoạn [1, N].</p>
      <h4>Ứng dụng chính:</h4>
      <ul>
        <li>Truy vấn tổng đoạn, phần tử nhỏ nhất/lớn nhất đoạn trong O(log N).</li>
        <li>Cập nhật giá trị một phần tử (Point Update) trong O(log N).</li>
        <li>Cập nhật giá trị cả một đoạn (Range Update) trong O(log N) với kỹ thuật <strong>Lazy Propagation</strong>.</li>
      </ul>
      <Code>{`void update(int id, int l, int r, int pos, int val) {
    if (l == r) {
        tree[id] = val;
        return;
    }
    int mid = (l + r) / 2;
    if (pos <= mid) update(id * 2, l, mid, pos, val);
    else update(id * 2 + 1, mid + 1, r, pos, val);
    tree[id] = max(tree[id * 2], tree[id * 2 + 1]);
}`}</Code>
    </>,
  },
  knapsack: {
    title: 'Bài toán cái túi (0/1 Knapsack Problem)', badge: 'Cơ bản - TB • O(N * W)',
    content: <>
      <p>Cho N đồ vật, mỗi đồ vật có trọng lượng W[i] và giá trị V[i]. Hãy chọn một số đồ vật sao cho tổng trọng lượng không vượt quá S và tổng giá trị thu được là lớn nhất.</p>
      <h4>Công thức truy hồi:</h4>
      <p>Gọi <code>dp[w]</code> là giá trị lớn nhất đạt được với cái túi có sức chứa w.</p>
      <Code>{`for (int i = 1; i <= n; i++) {
    for (int w = S; w >= weight[i]; w--) {
        dp[w] = max(dp[w], dp[w - weight[i]] + value[i]);
    }
}
cout << dp[S] << "\\n";`}</Code>
      <p><em>Lưu ý:</em> Vòng lặp thứ hai phải duyệt ngược từ S về weight[i] để đảm bảo mỗi đồ vật chỉ được chọn tối đa một lần.</p>
    </>,
  },
  dijkstra: {
    title: 'Thuật toán tìm đường đi ngắn nhất Dijkstra', badge: 'Trung bình • O(E log V)',
    content: <>
      <p>Thuật toán Dijkstra giải quyết bài toán tìm đường đi ngắn nhất từ một đỉnh nguồn cố định đến tất cả các đỉnh còn lại trên đồ thị có trọng số cạnh không âm.</p>
      <h4>Ý tưởng thuật toán:</h4>
      <p>Tại mỗi bước, thuật toán luôn chọn đỉnh u chưa thăm có khoảng cách d[u] nhỏ nhất hiện tại bằng cách sử dụng <code>std::priority_queue</code>, sau đó nới lỏng (relax) tất cả các cạnh kề với u.</p>
      <Code>{`priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<pair<long long, int>>> pq;
d[s] = 0;
pq.push({0, s});
while (!pq.empty()) {
    auto [du, u] = pq.top(); pq.pop();
    if (du > d[u]) continue;
    for (auto edge : adj[u]) {
        int v = edge.to; long long w = edge.weight;
        if (d[v] > d[u] + w) {
            d[v] = d[u] + w;
            pq.push({d[v], v});
        }
    }
}`}</Code>
    </>,
  },
});

export const getFallback = () => ({
  title: 'Chuyên đề thuật toán CodePro Wiki', badge: 'Chuyên sâu',
  content: <p>Nội dung chuyên đề đang được cập nhật thêm các ví dụ thực chiến và bài tập ứng dụng. Bạn có thể luyện tập các bài toán liên quan trong kho bài tập.</p>,
});

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/branding/codepro-logo-dark.png">
    <img src="docs/branding/codepro-logo.png" alt="CodeProOJ" width="300">
  </picture>
</p>

# CodeProOJ Web

Trang chấm bài lập trình thi đấu: luyện đề, mở kỳ thi, xem kết quả từng test và xếp hạng theo rating. Repository này chứa website, API và máy chấm. Ứng dụng desktop nằm ở [Codepro-Client](https://github.com/Codepro-OJ/Codepro-Client); OJ thi qua mạng LAN nằm ở [Submit-Offline](https://github.com/Codepro-OJ/Submit-Offline).

Kho đề, testcase và gói kỳ thi không nằm trong Git. Xem [cách tải snapshot dữ liệu](docs/deployment/problem-data.md) trước khi chạy trên máy mới.

## Thành phần

Trình duyệt → gateway Node (`:8888`) → Django (`:8000`) → Judge Manager (`:9999`) → hàng đợi → worker → sandbox.

| Dịch vụ | Lệnh | Cổng |
| --- | --- | --- |
| Django API và WebSocket | `python -m uvicorn backend.core.asgi:application --host 127.0.0.1 --port 8000 --reload` | 8000 |
| Judge Manager và worker | `python judge-system/judge-server/main.py` | 9999 |
| Gateway web | `node apps/web/server.js` | 8888 |
| Worker chống gian lận | `python manage.py run_anticheat_worker` | — |

Django không tự biên dịch hay chạy mã thí sinh: nó gửi bài cho Judge Manager và lưu `job_id`. Khi Judge Manager không phản hồi, bài được ghi lỗi hệ thống để chấm lại, không bao giờ được tính là đúng.

## Cấu trúc thư mục

```text
Codepro-Web/
├── apps/
│   ├── frontend/        # Giao diện React + TypeScript (TSX), build bằng Vite
│   │   └── src/
│   │       ├── pages/       # Mỗi file là một trang, ví dụ pages/ranking/index.tsx
│   │       ├── components/  # Thanh menu, chân trang, khung quản trị...
│   │       ├── features/    # Phần dùng chung theo chức năng
│   │       └── lib/         # API, định dạng, bảng màu rating
│   ├── web/             # Gateway: phục vụ trang, chuyển /api tới Django, giới hạn request, chặn admin theo IP
│   ├── worker/          # Tiến trình nền (npm run worker): kiểm tra backend và hàng đợi chấm
│   ├── ai-similarity/   # Dịch vụ so độ tương đồng mã nguồn (Docker)
│   └── problem-storage-queue/
├── backend/             # Django: core, api (v1, v2), judge, auth, users, ranking,
│                        # community, organizations, contest_admin, anti_cheat, problem_storage
├── frontend/
│   ├── css/             # CSS dùng chung, màu theo theme trong css/global/theme.css
│   ├── assets/          # Font, icon, ảnh
│   ├── html/            # 12 trang chưa chuyển sang TSX (cổng máy chấm, đăng nhập quản trị...)
│   ├── js/              # Script cho 12 trang trên
│   └── dist/            # Trang đã build (không có trong Git)
├── judge-system/        # Judge Manager, hàng đợi, worker, sandbox, checker, cấu hình ngôn ngữ
├── security/            # FullSecurityMiddleware và các kiểm tra liên quan
├── tests/               # Test Django và Jest (tests/security, tests/integration...)
├── scripts/             # Công cụ nhập, tạo và kiểm tra dữ liệu đề
├── docs/                # Tài liệu triển khai, máy chấm, bảo mật
└── infrastructure/      # Dockerfile và cấu hình Nginx
```

## Chạy trên máy

Cần Python 3.12, Node.js 24 và trình biên dịch của các ngôn ngữ muốn chấm.

```bash
python -m venv .venv
# Kích hoạt: .\.venv\Scripts\Activate.ps1 (PowerShell) hoặc source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
python manage.py migrate
python manage.py createsuperuser   # chỉ khi chưa có tài khoản quản trị
```

Trước lần chạy đầu:

- Sao chép `.env.example` thành `.env` và điền secret ngẫu nhiên cho `SECRET_KEY`, `JUDGE_AUTH_TOKEN`, `JUDGE_SECRET_TOKEN`, `DJANGO_SECRET_KEY`, `JWT_SECRET`, `DB_PASSWORD`. Tạo từng giá trị bằng `python -c "import secrets; print(secrets.token_urlsafe(48))"`.
- Sao chép `config/admin_ip_whitelist.example.json` thành `config/admin_ip_whitelist.json`. Thiếu file này thì gateway từ chối mọi trang quản trị.

Trên Windows, `start-dev.bat` build giao diện rồi mở bốn dịch vụ ở bốn cửa sổ. Nếu chạy tay, chạy `npm run build:web` trước khi mở gateway: web chỉ phục vụ trang đã build trong `frontend/dist`. `npm start` cũng chạy gateway.

Mở trang qua `http://localhost:8888`, không mở file bằng `file://`.

- Trang chính: [localhost:8888](http://localhost:8888)
- Quản trị: [localhost:8888/admin](http://localhost:8888/admin)
- Máy chấm: [localhost:8888/admin/judge](http://localhost:8888/admin/judge)

Gateway đọc `DJANGO_BACKEND_HOST`, `DJANGO_BACKEND_PORT` và `PORT`. Django đọc `JUDGE_SERVER_URL` và `JUDGE_AUTH_TOKEN`; token phải khớp với Judge Manager và không bao giờ được đưa xuống trình duyệt.

## Kiểm tra

```bash
npm run lint
npm run typecheck
npm run build:web
npm test                                            # Jest trong tests/
python manage.py test tests                         # test Django ở thư mục tests
python manage.py test backend.anti_cheat.tests      # một app
python -m unittest discover -s judge-system/tests   # test máy chấm
```

CI (`.github/workflows/ci.yml`) chạy lint, kiểm tra kiểu, build, Jest, toàn bộ test Django (kể cả `backend/**/test*.py`) và test máy chấm.

## Giao diện

Mỗi trang là một file trong `apps/frontend/src/pages/`. `npm run build:web` tạo một file HTML cho mỗi trang trong `frontend/dist/html/`, giữ nguyên địa chỉ trang. Màu theo theme dùng các token `--color-*`, `--table-*`, `--input-*`, `--code-bg` trong `frontend/css/global/theme.css`. Màu theo bậc rating nằm ở `apps/frontend/src/lib/rating.ts` và khớp với `UserRating.get_tier_info` ở backend.

Số liệu trên trang (thành viên, lượt thích, rating, số bài đã giải) được đếm từ dữ liệu thật. Rating chỉ đến từ kỳ thi có tính rating; người chưa thi là Unrated.

## Dữ liệu đề và chấm điểm

Gói bài nằm ở `CODEPRO_DATA_ROOT/problem-data/problems/{CODE}/`, mặc định `CODEPRO_DATA_ROOT` là thư mục `Codepro-Data/` hai cấp trên repo (repo ở `HQ/Codepro-Web` thì `Codepro-Data` nằm cạnh `HQ`). Mỗi test là một cặp `cases/*.in` và `cases/*.out`. File `testcases.json` (không bắt buộc) khai báo điểm từng test và nhóm subtask:

```json
{
  "cases": [
    {"id": "01", "points": 10, "subtask": 1, "sample": true},
    {"id": "02", "points": 20, "subtask": 1},
    {"id": "s2_01", "points": 30, "subtask": 2}
  ],
  "subtasks": [
    {"id": 1, "points": 30, "scoring_method": "all_or_nothing", "depends_on": []},
    {"id": 2, "points": 70, "scoring_method": "all_or_nothing", "depends_on": [1]}
  ]
}
```

`scoring_method` nhận `all_or_nothing`, `sum` hoặc `min`; `depends_on` là các nhóm phải đạt trước. Không có manifest thì mỗi test được 10 điểm. Lời giải mẫu cũng chạy qua hàng đợi và worker như bài nộp thường.

## Chống gian lận

`backend/anti_cheat` chạy trong một worker riêng sau khi bài nộp trong kỳ thi được lưu. Worker chuẩn hóa token, lấy dấu vân tay từ các cụm 7 token và tính độ tương đồng Jaccard giữa các bài cùng đề, cùng ngôn ngữ; ngưỡng mặc định là 89%. Kết quả chỉ là tín hiệu để người có quyền xem xét: hệ thống không tự khóa tài khoản hay loại thí sinh. Mọi thao tác cấu hình, xét hồ sơ, xử lý và khiếu nại được ghi audit log trong cùng giao dịch.

## Bảo mật

- Quyền và kiểm tra dữ liệu nằm ở backend, kể cả khi giao diện đã ẩn nút.
- Danh tính lấy từ phiên hoặc token đã xác thực, không lấy từ trường `user` hay header `X-Username`. Ghi bằng cookie `cp_session` cần CSRF.
- Quyền quản trị đến từ tài khoản staff/superuser đang hoạt động hoặc vai trò trong kỳ thi, tổ chức; không dựa vào tên tài khoản. Trang quản trị kiểm tra quyền qua `/api/v1/auth/me`.
- Gateway chỉ tin header IP từ loopback và `TRUSTED_PROXY_IPS`, và chỉ phục vụ file trong `frontend/`.

**Rủi ro còn lại:** mã thí sinh hiện được biên dịch và chạy trong cùng container với Judge Manager. Giới hạn tài nguyên, hạ quyền và quét từ khóa chưa đủ để chạy mã của người lạ. Trước khi nhận bài từ Internet, cần chạy mỗi job trong môi trường riêng, không mạng, không token dịch vụ.

## Máy chấm

Cổng quản trị máy chấm ở `/admin/judge`; API Django ở `/api/v1/admin/judge/*`. Danh sách worker lấy từ heartbeat, cấu hình trong `judge-system/config/workers.yml`. Hàng đợi và kết quả nằm trong bộ nhớ, nên khởi động lại Judge Manager sẽ mất các bài đang chờ. Xem [hướng dẫn Judge Admin](docs/judge-admin.md).

| Hiện tượng | Cách xử lý |
| --- | --- |
| Trang quản trị chuyển về đăng nhập hoặc báo 403 | Kiểm tra phiên đăng nhập, quyền Judge Admin và IP whitelist |
| `Judge Manager is unavailable` | Kiểm tra Judge Manager ở cổng 9999 và `JUDGE_SERVER_URL` |
| Judge Manager báo 401 | `JUDGE_AUTH_TOKEN` của Django và Judge Manager không khớp |
| Sửa `apps/web/*.js` mà không thấy thay đổi | Khởi động lại gateway |

## Triển khai

Xem [hướng dẫn triển khai bằng Docker Compose](docs/deployment/README.md). Compose chạy với `DEBUG=False`, chỉ mở gateway ở `127.0.0.1:8080` và cần reverse proxy HTTPS phía trước. Sau khi sửa mã, chạy `docker compose up --build -d`.

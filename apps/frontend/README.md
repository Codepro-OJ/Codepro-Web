# Giao diện web (React + TypeScript + Vite)

```bash
npm run typecheck                        # kiểm tra kiểu
npm run build:web                        # build ra frontend/dist/
node apps/frontend/build.mjs --watch     # tự build lại khi sửa mã
```

Gateway (`apps/web/server.js`) phục vụ trang trong `frontend/dist/html/` trước, sau đó mới tới 12 trang chưa có bản TSX trong `frontend/html/`. Địa chỉ trang không đổi. Các trang khác không còn bản HTML dự phòng, nên phải chạy `npm run build:web` trước khi mở web.

## Cấu trúc

| Thư mục | Nội dung |
| --- | --- |
| `src/pages/` | Mỗi tệp là một trang. `pages/problem/submit.tsx` ↔ `/frontend/html/problem/submit.html` |
| `src/features/<khu>/` | Kiểu dữ liệu và thành phần dùng chung trong một khu |
| `src/components/` | Thành phần dùng chung toàn trang: `Navbar`, `Footer`, `Modal`, `Icon`, `Markdown`, `CodeEditor`, `AdminLayout`, `Redirect` |
| `src/lib/` | `api`, `auth`, `i18n`, `live`, `format`, `rating`, `languages`, `page` |
| `src/jsx/` | JSX runtime riêng: tự dịch chữ và đổi emoji thành icon |

## Quy ước

- Trang export mặc định một component và `meta` (`title`, `css` theo đúng thứ tự ưu tiên, `bodyClass`, `aliases`).
- Lúc build, mỗi trang được nạp trong Node để đọc `meta`. Vì vậy không đụng tới `window`, `document`, `location`, `localStorage` ở cấp module; chỉ dùng bên trong component.
- CSS riêng của trang nằm ở `frontend/css/pages/<trang>.css`. Màu dùng token trong `frontend/css/global/theme.css`.
- Viết chữ tiếng Việt thẳng trong JSX. Thẻ HTML tự dịch; chỉ gọi `t()` cho `alert`, `confirm`. Câu có biến nên ghép thành một chuỗi (`` {`${n} điểm`} ``). Dùng `translate="no"` cho tên người dùng, mã bài, nội dung do người dùng nhập.
- Gọi API qua `api()` hoặc `useApi()`; không tự viết `fetch` với token/CSRF, trừ khi phản hồi không phải JSON (dùng `authHeaders()`).
- Không nạp `icons.js`, `i18n.js` cũ: chúng sửa DOM mà React đang quản lý.
- Chỉ `Markdown` được chèn HTML, sau khi đã lọc. Không dùng `dangerouslySetInnerHTML`.
- Trang quản trị dùng `AdminLayout` hoặc `AdminGuard`; quyền thật vẫn do backend kiểm tra.

---
name: CodeProOJ
description: Trang OJ thực dụng. Nền trắng, chữ đen, liên kết xanh, bảng dày; không trang trí.
colors:
  primary: "#0b57a4"
  navbar: "#12263f"
  success: "#1a7431"
  danger: "#b3261e"
  warning: "#8a5300"
  background: "#ffffff"
  background-secondary: "#f3f4f5"
  border: "#cdd1d5"
  text: "#1b1d1f"
  text-muted: "#565c62"
rounded:
  sm: "2px"
  md: "3px"
  lg: "3px"
---

# Design System: CodeProOJ

Giao diện là công cụ làm việc cho thí sinh và người ra đề. Chữ, bảng và liên kết làm việc; phần còn lại lùi ra sau.

Nguồn token duy nhất: `frontend/css/global/site-refresh.css` (nạp cuối trên mọi trang). Mục 12 của file đó là lớp kiểu dáng chung.

## Quy tắc

- **Màu:** một màu xanh cho liên kết và nút chính. Xanh lá, đỏ, cam chỉ dùng cho kết quả chấm và trạng thái. Luôn dùng token để có cả chế độ sáng và tối.
- **Chữ:** phông hệ thống, 15px; tiêu đề đậm vừa, tối đa 1.6rem. Mã nguồn dùng Consolas hoặc JetBrains Mono.
- **Khung:** một đường viền 1px, bo 3px. Không bóng đổ, không gradient, không lồng khung trong khung.
- **Nhãn trạng thái:** chữ có màu, không phải viên thuốc có nền.
- **Tab:** gạch chân, không phải nút.
- **Icon:** chỉ dùng khi nút không có chữ. Không đặt icon trước tiêu đề, không dùng emoji để trang trí.
- **Chuyển động:** không có hiệu ứng khi tải trang; bảng điểm vẫn được trượt dòng khi đổi hạng.

## Câu chữ

- Viết hoa chữ đầu câu, không VIẾT HOA CẢ DÒNG, không Viết Hoa Từng Từ.
- Tiêu đề là tên trang ("Bài tập", "Cuộc thi"), không phải khẩu hiệu.
- Không chú thích tiếng Anh trong ngoặc khi tiếng Việt đã rõ nghĩa.
- Không quảng cáo và không nêu số liệu, thành tích không có nguồn.

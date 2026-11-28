# GoatCompass Auth

App riêng cho đăng nhập, đăng ký, xác thực OTP và quên mật khẩu, tách khỏi app chính `goatcompass-client`
(cùng mô hình tách app với `goat-sports-auth` của GoatSports).

React 19 + TypeScript (Vite 8), Tailwind CSS 4, React Router 7, TanStack Query 5, lucide-react, jsencrypt.

## Chạy

```bash
# backend phải đang chạy (profile dev, cổng 8081)
npm install
npm run dev        # http://localhost:5174
npm run build      # typecheck + build production vào dist/
```

## Cách hai app phối hợp

1. App chính đưa người dùng sang `http://localhost:5174/login?redirect=<URL đang xem>` (hoặc `/register?redirect=...`).
2. Đăng nhập thành công, backend đặt cookie httpOnly `accessToken` / `refreshToken` cho domain `localhost`
   (`app.cookie.domain`), nên app chính trên cổng 5173 dùng chung phiên.
3. App auth chuyển trình duyệt về `redirect`. Chỉ chấp nhận URL thuộc `VITE_CLIENT_URL`, còn lại về trang chủ app chính
   (chặn open redirect).

`?redirect` được giữ nguyên khi đi qua đăng ký → nhập OTP → đăng nhập, và quên mật khẩu → nhập OTP → đăng nhập.
Vào `/login` khi đã có phiên hợp lệ thì quay về `redirect` ngay.

## Biến môi trường

File `.env` (không commit), mẫu ở `.env.example`.

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8081` | URL gốc của backend (backend phải cho phép origin `http://localhost:5174` trong `security.cors.allowed-origins`) |
| `VITE_CLIENT_URL` | `http://localhost:5173` | App chính: đích quay về sau khi đăng nhập, và là origin duy nhất được nhận trong `?redirect` |

## Trang

| Đường dẫn | Nội dung |
|---|---|
| `/login` | Đăng nhập bằng tên đăng nhập hoặc email. Tài khoản chưa kích hoạt → chuyển sang `/verify` |
| `/register` | Đăng ký, kiểm tra độ mạnh mật khẩu ngay khi gõ |
| `/verify?email=&purpose=` | Nhập OTP 6 số; `purpose=reset` khi xác nhận đặt lại mật khẩu. Gửi lại mã sau 60 giây |
| `/forgot-password` | Đặt mật khẩu mới, nhập OTP để hoàn tất |
| khác | Về `/login` (giữ query) |

## Cấu trúc

Bốn tầng như `goatcompass-client` (domain / application / infrastructure / presentation, `app/` là composition root).
`src/presentation/navigation.ts` xử lý `?redirect`. Giao diện theo `docs/COMPASS-DESIGN.md`: hai cột (form + bảng hành trình),
đăng ký có thanh bước Tạo tài khoản → Xác thực email → Bắt đầu.

import { environment } from '@/environments/environment';

/** Chỉ quay về app GoatCompass (VITE_CLIENT_URL), chặn ?redirect=https://trang-la.com (open redirect). */
const ALLOWED_ORIGINS = [new URL(environment.clientUrl).origin];

/** Địa chỉ quay về sau khi đăng nhập: tham số ?redirect nếu hợp lệ, không thì trang chủ app chính. */
export function resolveRedirect(requested: string | null | undefined): string {
  if (requested) {
    try {
      const url = new URL(requested);
      if (ALLOWED_ORIGINS.includes(url.origin)) {
        return url.href;
      }
    } catch {
      // không phải URL tuyệt đối: bỏ qua
    }
  }
  return environment.clientUrl;
}

/** Rời app auth sang app chính (khác origin nên không dùng router). */
export function leaveTo(url: string): void {
  window.location.assign(url);
}

/** Giữ ?redirect khi chuyển giữa các trang của app auth (đăng nhập ↔ đăng ký ↔ OTP...). */
export function withRedirect(path: string, redirect: string | null): string {
  if (!redirect) {
    return path;
  }
  const separator = path.includes('?') ? '&' : '?';
  return `${path}${separator}redirect=${encodeURIComponent(redirect)}`;
}

export const CLIENT_HOME = environment.clientUrl;

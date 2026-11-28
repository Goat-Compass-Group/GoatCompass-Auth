import { isRequestError } from '@/domain/common/request-error';

/** Mật khẩu đúng nhưng tài khoản chưa kích hoạt: backend đã (hoặc không) gửi OTP, client mở bước nhập mã. */
export function accountInactiveInfo(error: unknown): { email: string; codeSent: boolean } | null {
  if (!isRequestError(error) || error.code !== 'ACCOUNT_INACTIVE') {
    return null;
  }
  const data = (error.data ?? {}) as { email?: string; codeSent?: boolean };
  return data.email ? { email: data.email, codeSent: data.codeSent !== false } : null;
}

export function isAccountBlocked(error: unknown): boolean {
  return isRequestError(error) && error.code === 'ACCOUNT_BLOCKED';
}

export function isRateLimited(error: unknown): boolean {
  return isRequestError(error) && error.status === 429;
}

/** Thông điệp hiển thị cho người dùng: ưu tiên thông điệp tiếng Việt của backend. */
export function errorMessage(error: unknown, fallback = 'Đã xảy ra lỗi, vui lòng thử lại.'): string {
  if (isAccountBlocked(error)) {
    return 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.';
  }
  return error instanceof Error && error.message ? error.message : fallback;
}

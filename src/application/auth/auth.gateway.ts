import type {
  RegisterInput,
  ResetPasswordInput,
  User,
} from '@/domain/auth/auth.model';

/**
 * Port: xác thực với backend. Mật khẩu truyền vào ở dạng gốc; adapter tự mã hóa RSA trước khi gửi.
 * Token nằm trong cookie httpOnly nên application không bao giờ thấy token.
 * Hiện thực: infrastructure/auth/http-auth.gateway.ts.
 */
export interface AuthGateway {
  /** Người đang đăng nhập; null khi chưa đăng nhập hoặc phiên đã hết (đã thử refresh). */
  me(): Promise<User | null>;
  login(identifier: string, password: string): Promise<User>;
  register(input: RegisterInput): Promise<User>;
  verify(email: string, code: string): Promise<void>;
  resendCode(email: string): Promise<void>;
  /** Giữ mật khẩu mới chờ OTP; nhập đúng mã ở verify() thì mật khẩu mới có hiệu lực. */
  forgotPassword(input: ResetPasswordInput): Promise<void>;
}

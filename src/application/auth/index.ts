/**
 * Hợp đồng công khai của application/auth cho presentation: hook, provider, kiểu dữ liệu và quy tắc nhập liệu.
 * Presentation chỉ import từ đây, không import thẳng domain hay infrastructure.
 */
export * from './auth.queries';
export * from './auth.errors';
export { AuthGatewayProvider } from './auth-gateway.context';
export type { AuthGateway } from './auth.gateway';
export type {
  RegisterInput,
  ResetPasswordInput,
  Role,
  User,
  UserStatus,
} from '@/domain/auth/auth.model';
export {
  EMAIL_PATTERN,
  isStrongPassword,
  OTP_LENGTH,
  PASSWORD_RULES,
  RESEND_COOLDOWN_SECONDS,
  USERNAME_PATTERN,
} from '@/domain/auth/auth.model';

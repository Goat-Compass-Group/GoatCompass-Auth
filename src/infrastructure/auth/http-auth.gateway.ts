import type { AuthGateway } from '@/application/auth';
import type {
  RegisterInput,
  ResetPasswordInput,
  User,
} from '@/domain/auth/auth.model';
import { ApiError, apiRequest } from '@/infrastructure/http/api-client';
import { createPasswordEncryptor } from './password-encryptor';

/** Các endpoint mà 401 là kết quả thật, không phải access token hết hạn: không tự refresh. */
const PUBLIC = { refreshOnUnauthorized: false } as const;

/** Adapter: hiện thực AuthGateway bằng REST API /api/v1/auth của backend. */
export class HttpAuthGateway implements AuthGateway {
  async me(): Promise<User | null> {
    try {
      return await apiRequest<User>('GET', '/auth/me');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return null;
      }
      throw error;
    }
  }

  async login(identifier: string, password: string): Promise<User> {
    const encrypt = await createPasswordEncryptor();
    return apiRequest<User>('POST', '/auth/login', {
      ...PUBLIC,
      body: { username: identifier, password: encrypt(password) },
    });
  }

  async register(input: RegisterInput): Promise<User> {
    const encrypt = await createPasswordEncryptor();
    return apiRequest<User>('POST', '/auth/register', {
      ...PUBLIC,
      body: { ...input, password: encrypt(input.password), confirmPassword: encrypt(input.confirmPassword) },
    });
  }

  verify(email: string, code: string): Promise<void> {
    return apiRequest<void>('POST', '/auth/verify', { ...PUBLIC, body: { email, verificationCode: code } });
  }

  resendCode(email: string): Promise<void> {
    return apiRequest<void>('POST', '/auth/resend', { ...PUBLIC, params: { email } });
  }

  async forgotPassword(input: ResetPasswordInput): Promise<void> {
    const encrypt = await createPasswordEncryptor();
    return apiRequest<void>('PUT', '/auth/forgot-password', {
      ...PUBLIC,
      body: { email: input.email, password: encrypt(input.password), confirmPassword: encrypt(input.confirmPassword) },
    });
  }

}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  RegisterInput,
  ResetPasswordInput,
  User,
} from '@/domain/auth/auth.model';
import { useAuthGateway } from './auth-gateway.context';

const CURRENT_USER = ['auth', 'me'] as const;

/** Người đang đăng nhập (null = khách). Chỉ tải một lần; đăng nhập/đăng xuất tự cập nhật cache. */
export function useCurrentUser() {
  const gateway = useAuthGateway();
  return useQuery({ queryKey: CURRENT_USER, queryFn: () => gateway.me(), staleTime: Infinity, retry: false });
}

export function useLogin() {
  const gateway = useAuthGateway();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ identifier, password }: { identifier: string; password: string }) =>
      gateway.login(identifier, password),
    onSuccess: (user) => queryClient.setQueryData<User | null>(CURRENT_USER, user),
  });
}

export function useRegister() {
  const gateway = useAuthGateway();
  return useMutation({ mutationFn: (input: RegisterInput) => gateway.register(input) });
}

export function useVerifyCode() {
  const gateway = useAuthGateway();
  return useMutation({ mutationFn: ({ email, code }: { email: string; code: string }) => gateway.verify(email, code) });
}

export function useResendCode() {
  const gateway = useAuthGateway();
  return useMutation({ mutationFn: (email: string) => gateway.resendCode(email) });
}

export function useForgotPassword() {
  const gateway = useAuthGateway();
  return useMutation({ mutationFn: (input: ResetPasswordInput) => gateway.forgotPassword(input) });
}


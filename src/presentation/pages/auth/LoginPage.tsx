import { UserRound } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { accountInactiveInfo, errorMessage, useCurrentUser, useLogin } from '@/application/auth';
import { AuthCard } from '@/presentation/components/AuthCard';
import { FormAlert, PasswordField, SubmitButton, TextField } from '@/presentation/components/form/FormControls';
import { leaveTo, resolveRedirect, withRedirect } from '@/presentation/navigation';

interface LoginState {
  notice?: string;
  identifier?: string;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as LoginState;
  const [params] = useSearchParams();
  const redirect = params.get('redirect');
  const target = resolveRedirect(redirect);

  const me = useCurrentUser();
  const login = useLogin();
  const [identifier, setIdentifier] = useState(state.identifier ?? '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});

  // Đã đăng nhập sẵn (cookie còn hạn): quay về app chính luôn
  useEffect(() => {
    if (me.data) leaveTo(target);
  }, [me.data, target]);

  const leaving = !!me.data || login.isSuccess;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = {
      identifier: identifier.trim() ? undefined : 'Bắt buộc',
      password: password ? undefined : 'Bắt buộc',
    };
    setErrors(next);
    if (next.identifier || next.password) return;
    login.mutate(
      { identifier: identifier.trim(), password },
      {
        onSuccess: () => leaveTo(target),
        onError: (error) => {
          const inactive = accountInactiveInfo(error);
          if (inactive) {
            navigate(withRedirect(`/verify?email=${encodeURIComponent(inactive.email)}`, redirect), {
              state: { codeSent: inactive.codeSent, fromLogin: true },
            });
          }
        },
      },
    );
  };

  const showError = login.isError && !accountInactiveInfo(login.error);

  return (
    <AuthCard
      title="Chào mừng trở lại"
      subtitle="Đăng nhập để tiếp tục hành trình nghề nghiệp của bạn."
      loading={login.isPending || me.isPending || leaving}
      footer={
        <>
          Chưa có tài khoản?{' '}
          <Link to={withRedirect('/register', redirect)} className="auth-link">
            Đăng ký ngay
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="grid gap-5">
        {state.notice && !login.isError && <FormAlert tone="success">{state.notice}</FormAlert>}
        {showError && <FormAlert tone="error">{errorMessage(login.error)}</FormAlert>}
        <TextField
          size="lg"
          icon={<UserRound />}
          label="Tên đăng nhập hoặc email"
          name="username"
          placeholder="Tên đăng nhập hoặc email"
          autoComplete="username"
          autoFocus={!state.identifier}
          value={identifier}
          error={errors.identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
        <PasswordField
          size="lg"
          label="Mật khẩu"
          name="password"
          placeholder="••••••••"
          autoComplete="current-password"
          autoFocus={!!state.identifier}
          value={password}
          error={errors.password}
          onChange={(e) => setPassword(e.target.value)}
          labelAside={
            <Link to={withRedirect('/forgot-password', redirect)} className="auth-link text-[14px]">
              Quên mật khẩu?
            </Link>
          }
        />
        <SubmitButton size="lg" block loading={login.isPending || leaving} loadingLabel={leaving ? 'Đang chuyển hướng…' : 'Đang đăng nhập…'}>
          Đăng nhập
        </SubmitButton>
      </form>
    </AuthCard>
  );
}

import { LoaderCircle } from 'lucide-react';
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
    if (me.data) {
      leaveTo(target);
    }
  }, [me.data, target]);

  if (me.isPending || me.data || login.isSuccess) {
    return (
      <div role="status" className="flex items-center gap-2 py-24 text-slate-500">
        <LoaderCircle className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
        {me.isPending ? 'Đang tải…' : 'Đang chuyển hướng…'}
      </div>
    );
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = {
      identifier: identifier.trim() ? undefined : 'Nhập tên đăng nhập hoặc email',
      password: password ? undefined : 'Nhập mật khẩu',
    };
    setErrors(next);
    if (next.identifier || next.password) {
      return;
    }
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
      title="Đăng nhập"
      subtitle="Chào mừng trở lại GoatCompass."
      footer={
        <>
          Chưa có tài khoản?{' '}
          <Link to={withRedirect('/register', redirect)} className="font-semibold text-primary hover:underline">
            Đăng ký
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {state.notice && !login.isError && <FormAlert tone="success">{state.notice}</FormAlert>}
        {showError && <FormAlert tone="error">{errorMessage(login.error)}</FormAlert>}
        <TextField
          label="Tên đăng nhập hoặc email"
          name="username"
          autoComplete="username"
          autoFocus={!state.identifier}
          value={identifier}
          error={errors.identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
        <div>
          <PasswordField
            label="Mật khẩu"
            name="password"
            autoComplete="current-password"
            autoFocus={!!state.identifier}
            value={password}
            error={errors.password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="mt-2 text-right">
            <Link to={withRedirect('/forgot-password', redirect)} className="text-sm font-medium text-primary hover:underline">
              Quên mật khẩu?
            </Link>
          </div>
        </div>
        <SubmitButton loading={login.isPending}>Đăng nhập</SubmitButton>
      </form>
    </AuthCard>
  );
}

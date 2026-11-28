import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  EMAIL_PATTERN,
  errorMessage,
  isStrongPassword,
  PASSWORD_RULES,
  useForgotPassword,
  type ResetPasswordInput,
} from '@/application/auth';
import { AuthCard } from '@/presentation/components/AuthCard';
import { withRedirect } from '@/presentation/navigation';
import { FormAlert, PasswordChecklist, PasswordField, SubmitButton, TextField } from '@/presentation/components/form/FormControls';

type Errors = Partial<Record<keyof ResetPasswordInput, string>>;

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const forgot = useForgotPassword();
  const [params] = useSearchParams();
  const redirect = params.get('redirect');
  const [form, setForm] = useState<ResetPasswordInput>({ email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState<Errors>({});

  const set = (field: keyof ResetPasswordInput) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {
      email: EMAIL_PATTERN.test(form.email.trim()) ? undefined : 'Email không hợp lệ',
      password: isStrongPassword(form.password) ? undefined : 'Mật khẩu chưa đủ mạnh',
      confirmPassword: form.confirmPassword === form.password ? undefined : 'Mật khẩu xác nhận không khớp',
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) {
      return;
    }
    const email = form.email.trim();
    forgot.mutate(
      { ...form, email },
      {
        onSuccess: () =>
          navigate(withRedirect(`/verify?email=${encodeURIComponent(email)}&purpose=reset`, redirect), {
            state: { codeSent: true },
          }),
      },
    );
  };

  return (
    <AuthCard
      title="Quên mật khẩu"
      subtitle="Đặt mật khẩu mới, sau đó nhập mã xác thực gửi tới email để hoàn tất."
      footer={
        <Link to={withRedirect('/login', redirect)} className="font-semibold text-primary hover:underline">
          Quay lại đăng nhập
        </Link>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {forgot.isError && <FormAlert tone="error">{errorMessage(forgot.error)}</FormAlert>}
        <TextField label="Email" name="email" type="email" autoComplete="email" inputMode="email" autoFocus value={form.email} error={errors.email} onChange={set('email')} />
        <PasswordField
          label="Mật khẩu mới"
          name="password"
          autoComplete="new-password"
          value={form.password}
          error={errors.password}
          hint={<PasswordChecklist password={form.password} rules={PASSWORD_RULES} />}
          onChange={set('password')}
        />
        <PasswordField
          label="Nhập lại mật khẩu mới"
          name="confirmPassword"
          autoComplete="new-password"
          value={form.confirmPassword}
          error={errors.confirmPassword}
          onChange={set('confirmPassword')}
        />
        <SubmitButton loading={forgot.isPending}>Gửi mã xác thực</SubmitButton>
      </form>
    </AuthCard>
  );
}

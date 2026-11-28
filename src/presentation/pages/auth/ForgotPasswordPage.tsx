import { Mail } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { EMAIL_PATTERN, errorMessage, isStrongPassword, useForgotPassword, type ResetPasswordInput } from '@/application/auth';
import { AuthCard } from '@/presentation/components/AuthCard';
import { FormAlert, PasswordField, PasswordStrength, SubmitButton, TextField } from '@/presentation/components/form/FormControls';
import { withRedirect } from '@/presentation/navigation';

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
      password: isStrongPassword(form.password) ? undefined : 'Chưa đủ mạnh',
      confirmPassword: form.confirmPassword === form.password ? undefined : 'Không khớp',
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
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
      title="Đặt lại mật khẩu"
      subtitle="Đặt mật khẩu mới, rồi nhập mã xác thực gửi tới email để hoàn tất."
      loading={forgot.isPending}
      footer={
        <Link to={withRedirect('/login', redirect)} className="auth-link">
          Quay lại đăng nhập
        </Link>
      }
    >
      <form onSubmit={submit} noValidate className="grid gap-5">
        {forgot.isError && <FormAlert tone="error">{errorMessage(forgot.error)}</FormAlert>}
        <TextField size="lg" icon={<Mail />} label="Email" name="email" type="email" inputMode="email" placeholder="ban@email.com"
          autoComplete="email" autoFocus value={form.email} error={errors.email} onChange={set('email')} />
        <PasswordField size="lg" label="Mật khẩu mới" name="password" placeholder="••••••••" autoComplete="new-password"
          value={form.password} error={errors.password} onChange={set('password')} />
        <PasswordField size="lg" label="Nhập lại mật khẩu mới" name="confirmPassword" placeholder="••••••••" autoComplete="new-password"
          value={form.confirmPassword} error={errors.confirmPassword} onChange={set('confirmPassword')} />
        {form.password && <PasswordStrength password={form.password} />}
        <SubmitButton size="lg" block loading={forgot.isPending} loadingLabel="Đang gửi mã…">
          Gửi mã xác thực
        </SubmitButton>
      </form>
    </AuthCard>
  );
}

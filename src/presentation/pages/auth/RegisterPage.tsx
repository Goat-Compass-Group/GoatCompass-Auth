import { AtSign, Mail, UserRound } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  EMAIL_PATTERN,
  errorMessage,
  isStrongPassword,
  USERNAME_PATTERN,
  useRegister,
  type RegisterInput,
} from '@/application/auth';
import { AuthCard, SignupStepper } from '@/presentation/components/AuthCard';
import { FormAlert, PasswordField, PasswordStrength, SubmitButton, TextField } from '@/presentation/components/form/FormControls';
import { withRedirect } from '@/presentation/navigation';

type Errors = Partial<Record<keyof RegisterInput, string>>;

function validate(form: RegisterInput): Errors {
  return {
    username: USERNAME_PATTERN.test(form.username.trim()) ? undefined : '3–50 ký tự: chữ không dấu, số, . hoặc _',
    fullName: form.fullName.trim() ? undefined : 'Bắt buộc',
    email: EMAIL_PATTERN.test(form.email.trim()) ? undefined : 'Email không hợp lệ',
    password: isStrongPassword(form.password) ? undefined : 'Chưa đủ mạnh',
    confirmPassword: form.confirmPassword === form.password ? undefined : 'Không khớp',
  };
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect');
  const register = useRegister();
  const [form, setForm] = useState<RegisterInput>({ username: '', fullName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState<Errors>({});

  const set = (field: keyof RegisterInput) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = validate(form);
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    const input = { ...form, username: form.username.trim(), fullName: form.fullName.trim(), email: form.email.trim() };
    register.mutate(input, {
      onSuccess: (user) =>
        navigate(withRedirect(`/verify?email=${encodeURIComponent(user.email)}`, redirect), { state: { codeSent: true } }),
    });
  };

  return (
    <AuthCard
      wide
      stepper={<SignupStepper current={0} />}
      title="Tạo tài khoản"
      subtitle="Miễn phí. Lưu hồ sơ kỹ năng và lộ trình học của bạn."
      loading={register.isPending}
      footer={
        <>
          Đã có tài khoản?{' '}
          <Link to={withRedirect('/login', redirect)} className="auth-link">
            Đăng nhập
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="grid gap-5">
        {register.isError && <FormAlert tone="error">{errorMessage(register.error)}</FormAlert>}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
          <TextField size="lg" icon={<UserRound />} label="Họ và tên" name="fullName" placeholder="Nguyễn Văn A"
            autoComplete="name" autoFocus value={form.fullName} error={errors.fullName} onChange={set('fullName')} />
          <TextField size="lg" icon={<AtSign />} label="Tên đăng nhập" name="username" placeholder="nguyenvana"
            autoComplete="username" value={form.username} error={errors.username} onChange={set('username')} />
        </div>
        <TextField size="lg" icon={<Mail />} label="Email" name="email" type="email" inputMode="email" placeholder="ban@email.com"
          autoComplete="email" value={form.email} error={errors.email} onChange={set('email')} />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
          <PasswordField size="lg" label="Mật khẩu" name="password" placeholder="••••••••" autoComplete="new-password"
            value={form.password} error={errors.password} onChange={set('password')} />
          <PasswordField size="lg" label="Nhập lại mật khẩu" name="confirmPassword" placeholder="••••••••" autoComplete="new-password"
            value={form.confirmPassword} error={errors.confirmPassword} onChange={set('confirmPassword')} />
        </div>
        <PasswordStrength password={form.password} />
        <SubmitButton size="lg" block loading={register.isPending} loadingLabel="Đang tạo tài khoản…">
          Đăng ký
        </SubmitButton>
      </form>
    </AuthCard>
  );
}

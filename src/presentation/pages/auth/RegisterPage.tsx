import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  EMAIL_PATTERN,
  errorMessage,
  isStrongPassword,
  PASSWORD_RULES,
  USERNAME_PATTERN,
  useRegister,
  type RegisterInput,
} from '@/application/auth';
import { AuthCard } from '@/presentation/components/AuthCard';
import { withRedirect } from '@/presentation/navigation';
import { FormAlert, PasswordChecklist, PasswordField, SubmitButton, TextField } from '@/presentation/components/form/FormControls';

type Errors = Partial<Record<keyof RegisterInput, string>>;

function validate(form: RegisterInput): Errors {
  return {
    username: USERNAME_PATTERN.test(form.username.trim())
      ? undefined
      : 'Tên đăng nhập gồm 3–50 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới',
    fullName: form.fullName.trim() ? undefined : 'Nhập họ tên',
    email: EMAIL_PATTERN.test(form.email.trim()) ? undefined : 'Email không hợp lệ',
    password: isStrongPassword(form.password) ? undefined : 'Mật khẩu chưa đủ mạnh',
    confirmPassword: form.confirmPassword === form.password ? undefined : 'Mật khẩu xác nhận không khớp',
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
    if (Object.values(next).some(Boolean)) {
      return;
    }
    const input = { ...form, username: form.username.trim(), fullName: form.fullName.trim(), email: form.email.trim() };
    register.mutate(input, {
      onSuccess: (user) =>
        navigate(withRedirect(`/verify?email=${encodeURIComponent(user.email)}`, redirect), { state: { codeSent: true } }),
    });
  };

  return (
    <AuthCard
      title="Tạo tài khoản"
      subtitle="Lưu hồ sơ kỹ năng và lộ trình học của bạn. Chúng tôi sẽ gửi mã xác thực tới email."
      footer={
        <>
          Đã có tài khoản?{' '}
          <Link to={withRedirect('/login', redirect)} className="font-semibold text-primary hover:underline">
            Đăng nhập
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {register.isError && <FormAlert tone="error">{errorMessage(register.error)}</FormAlert>}
        <TextField label="Họ và tên" name="fullName" autoComplete="name" autoFocus value={form.fullName} error={errors.fullName} onChange={set('fullName')} />
        <TextField
          label="Tên đăng nhập"
          name="username"
          autoComplete="username"
          value={form.username}
          error={errors.username}
          hint="Chữ không dấu, số, dấu chấm hoặc gạch dưới."
          onChange={set('username')}
        />
        <TextField label="Email" name="email" type="email" autoComplete="email" inputMode="email" value={form.email} error={errors.email} onChange={set('email')} />
        <PasswordField
          label="Mật khẩu"
          name="password"
          autoComplete="new-password"
          value={form.password}
          error={errors.password}
          hint={<PasswordChecklist password={form.password} rules={PASSWORD_RULES} />}
          onChange={set('password')}
        />
        <PasswordField
          label="Nhập lại mật khẩu"
          name="confirmPassword"
          autoComplete="new-password"
          value={form.confirmPassword}
          error={errors.confirmPassword}
          onChange={set('confirmPassword')}
        />
        <SubmitButton loading={register.isPending}>Đăng ký</SubmitButton>
      </form>
    </AuthCard>
  );
}

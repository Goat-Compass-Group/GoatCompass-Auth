import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  errorMessage,
  OTP_LENGTH,
  RESEND_COOLDOWN_SECONDS,
  useResendCode,
  useVerifyCode,
} from '@/application/auth';
import { AuthCard } from '@/presentation/components/AuthCard';
import { withRedirect } from '@/presentation/navigation';
import { FormAlert, SubmitButton } from '@/presentation/components/form/FormControls';

interface VerifyState {
  /** false: backend không gửi thêm mã (đã gửi quá nhiều lần), dùng mã nhận trước đó. */
  codeSent?: boolean;
  fromLogin?: boolean;
}

/** Nhập mã OTP 6 số gửi qua email: kích hoạt tài khoản (purpose mặc định) hoặc xác nhận đặt lại mật khẩu (purpose=reset). */
export function VerifyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as VerifyState;
  const [params] = useSearchParams();
  const email = params.get('email') ?? '';
  const isReset = params.get('purpose') === 'reset';
  const redirect = params.get('redirect');

  const verify = useVerifyCode();
  const resend = useResendCode();
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(state.codeSent === false ? 0 : RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = window.setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  if (!email) {
    return (
      <AuthCard title="Thiếu thông tin" subtitle="Không xác định được email cần xác thực.">
        <Link to={withRedirect('/login', redirect)} className="font-semibold text-primary hover:underline">
          Về trang đăng nhập
        </Link>
      </AuthCard>
    );
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (code.length !== OTP_LENGTH) {
      setCodeError(`Mã xác thực gồm ${OTP_LENGTH} chữ số`);
      return;
    }
    setCodeError(null);
    verify.mutate(
      { email, code },
      {
        onSuccess: () =>
          navigate(withRedirect('/login', redirect), {
            replace: true,
            state: {
              identifier: email,
              notice: isReset
                ? 'Đặt lại mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới.'
                : 'Kích hoạt tài khoản thành công. Hãy đăng nhập để bắt đầu.',
            },
          }),
      },
    );
  };

  const resendCode = () => {
    resend.mutate(email, { onSuccess: () => setCooldown(RESEND_COOLDOWN_SECONDS) });
  };

  return (
    <AuthCard
      title={isReset ? 'Xác nhận đặt lại mật khẩu' : 'Xác thực email'}
      subtitle={
        <>
          Nhập mã {OTP_LENGTH} số đã gửi tới <strong className="text-slate-800">{email}</strong>.
          {isReset && ' Mật khẩu mới chỉ có hiệu lực sau khi nhập đúng mã.'}
        </>
      }
      footer={
        <Link to={withRedirect('/login', redirect)} className="font-semibold text-primary hover:underline">
          Quay lại đăng nhập
        </Link>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {state.fromLogin && <FormAlert tone="info">Tài khoản của bạn chưa được kích hoạt.</FormAlert>}
        {state.codeSent === false && (
          <FormAlert tone="info">Bạn đã yêu cầu mã nhiều lần. Hãy dùng mã trong email gần nhất.</FormAlert>
        )}
        {verify.isError && <FormAlert tone="error">{errorMessage(verify.error)}</FormAlert>}
        {resend.isError && <FormAlert tone="error">{errorMessage(resend.error)}</FormAlert>}
        {resend.isSuccess && !verify.isError && <FormAlert tone="success">Đã gửi mã mới, vui lòng kiểm tra email.</FormAlert>}

        <div>
          <label htmlFor="otp" className="mb-1.5 block text-sm font-medium text-slate-700">
            Mã xác thực
          </label>
          <input
            id="otp"
            name="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={OTP_LENGTH}
            value={code}
            aria-invalid={!!codeError}
            aria-describedby={codeError ? 'otp-error' : undefined}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, OTP_LENGTH))}
            className={`block w-full rounded-lg border bg-white px-3 py-3 text-center font-mono text-2xl tracking-[0.5em] text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
              codeError ? 'border-red-400 focus:ring-red-200' : 'border-slate-300 focus:border-primary focus:ring-primary/30'
            }`}
          />
          {codeError && (
            <p id="otp-error" className="mt-1.5 text-sm text-red-600">
              {codeError}
            </p>
          )}
        </div>

        <SubmitButton loading={verify.isPending}>Xác nhận</SubmitButton>

        <p className="text-center text-sm text-slate-600">
          Không nhận được mã?{' '}
          <button
            type="button"
            onClick={resendCode}
            disabled={cooldown > 0 || resend.isPending}
            className="font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
          >
            {cooldown > 0 ? `Gửi lại sau ${cooldown}s` : 'Gửi lại mã'}
          </button>
        </p>
      </form>
    </AuthCard>
  );
}

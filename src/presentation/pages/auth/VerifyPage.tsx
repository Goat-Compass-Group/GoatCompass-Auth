import { MailCheck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { errorMessage, OTP_LENGTH, RESEND_COOLDOWN_SECONDS, useResendCode, useVerifyCode } from '@/application/auth';
import { AuthCard, SignupStepper } from '@/presentation/components/AuthCard';
import { OtpInput } from '@/presentation/components/OtpInput';
import { FormAlert, SubmitButton } from '@/presentation/components/form/FormControls';
import { withRedirect } from '@/presentation/navigation';

interface VerifyState {
  /** false: backend không gửi thêm mã (đã gửi quá nhiều lần), dùng mã nhận trước đó. */
  codeSent?: boolean;
  fromLogin?: boolean;
}

/** Nhập mã OTP 6 số gửi qua email: kích hoạt tài khoản (mặc định) hoặc xác nhận đặt lại mật khẩu (purpose=reset). */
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
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  if (!email) {
    return (
      <AuthCard title="Thiếu thông tin" subtitle="Không xác định được email cần xác thực.">
        <Link to={withRedirect('/login', redirect)} className="btn btn-primary btn-lg btn-block">
          Về trang đăng nhập
        </Link>
      </AuthCard>
    );
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (code.length !== OTP_LENGTH) {
      setCodeError(`Nhập đủ ${OTP_LENGTH} chữ số`);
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

  return (
    <AuthCard
      stepper={isReset ? undefined : <SignupStepper current={1} />}
      title={isReset ? 'Xác nhận mật khẩu mới' : 'Kiểm tra email của bạn'}
      subtitle={
        <>
          Nhập mã {OTP_LENGTH} số đã gửi tới <strong className="text-ink">{email}</strong>.
          {isReset && ' Mật khẩu mới chỉ có hiệu lực sau khi nhập đúng mã.'}
        </>
      }
      loading={verify.isPending || resend.isPending}
      footer={
        <Link to={withRedirect('/login', redirect)} className="auth-link">
          Quay lại đăng nhập
        </Link>
      }
    >
      <form onSubmit={submit} noValidate className="grid gap-5">
        {state.fromLogin && <FormAlert tone="info">Tài khoản của bạn chưa được kích hoạt. Mã xác thực đã được gửi tới email.</FormAlert>}
        {state.codeSent === false && <FormAlert tone="info">Bạn đã yêu cầu mã nhiều lần. Hãy dùng mã trong email gần nhất.</FormAlert>}
        {verify.isError && <FormAlert tone="error">{errorMessage(verify.error)}</FormAlert>}
        {resend.isError && <FormAlert tone="error">{errorMessage(resend.error)}</FormAlert>}
        {resend.isSuccess && !verify.isError && <FormAlert tone="success">Đã gửi mã mới, vui lòng kiểm tra email.</FormAlert>}

        <div className="field">
          <div className="field__head">
            <span className="field__label flex items-center gap-2">
              <MailCheck className="h-4 w-4 text-primary" aria-hidden="true" /> Mã xác thực
            </span>
            {codeError && <span id="otp-error" role="alert" className="field__error">{codeError}</span>}
          </div>
          <OtpInput value={code} onChange={setCode} length={OTP_LENGTH} invalid={!!codeError} describedBy={codeError ? 'otp-error' : undefined} />
        </div>

        <SubmitButton size="lg" block loading={verify.isPending} loadingLabel="Đang xác thực…">
          Xác nhận
        </SubmitButton>

        <p className="m-0 text-center text-[14px] font-bold text-body">
          Không nhận được mã?{' '}
          <button
            type="button"
            onClick={() => resend.mutate(email, { onSuccess: () => setCooldown(RESEND_COOLDOWN_SECONDS) })}
            disabled={cooldown > 0 || resend.isPending}
            className="cursor-pointer border-0 bg-transparent p-0 font-extrabold text-primary hover:underline disabled:cursor-not-allowed disabled:text-body disabled:no-underline"
          >
            {cooldown > 0 ? <span className="tabular-nums">Gửi lại sau {cooldown}s</span> : 'Gửi lại mã'}
          </button>
        </p>
      </form>
    </AuthCard>
  );
}

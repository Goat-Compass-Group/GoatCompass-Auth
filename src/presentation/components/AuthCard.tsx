import type { ReactNode } from 'react';

/** Khối form của trang đăng nhập/đăng ký: tiêu đề, phụ đề, nội dung, chân. `loading` hiện thanh mảnh trên đỉnh trang. */
export function AuthCard({ title, subtitle, children, footer, loading = false, wide = false, stepper }: {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  loading?: boolean;
  wide?: boolean;
  stepper?: ReactNode;
}) {
  return (
    <section className={`auth-panel ${wide ? 'auth-panel--wide' : ''}`} aria-busy={loading}>
      {loading && <span className="auth-panel__loading" aria-hidden="true" />}
      {stepper}
      <header className="mb-8">
        <h1 className="t-title">{title}</h1>
        {subtitle && <p className="mt-2 mb-0 text-[16px] text-body">{subtitle}</p>}
      </header>
      {children}
      {footer && <div className="auth-panel__foot">{footer}</div>}
    </section>
  );
}

const STEPS = ['Tạo tài khoản', 'Xác thực email', 'Bắt đầu'];

/** Thanh bước của luồng đăng ký (0 = tạo tài khoản, 1 = xác thực email). */
export function SignupStepper({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol className="stepper" aria-label={`Bước ${current + 1}/3: ${STEPS[current]}`}>
      {STEPS.map((step, i) => (
        <li key={step} data-state={i < current ? 'done' : i === current ? 'current' : 'todo'} aria-current={i === current ? 'step' : undefined}>
          {step}
        </li>
      ))}
    </ol>
  );
}

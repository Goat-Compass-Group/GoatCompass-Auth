import type { ReactNode } from 'react';

/**
 * Thẻ của trang đăng nhập/đăng ký (GOAT-DESIGN.md "auth-card"): tiêu đề heading-xl in hoa màu primary, phụ đề,
 * nội dung, chân thẻ có đường kẻ. `loading` hiện thanh 3px chạy ngang đỉnh thẻ.
 */
export function AuthCard({ title, subtitle, children, footer, loading = false, wide = false }: {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  loading?: boolean;
  wide?: boolean;
}) {
  return (
    <section className={`auth-card ${wide ? 'auth-card--wide' : ''}`} aria-busy={loading}>
      {loading && <span className="auth-card__loading" aria-hidden="true" />}
      <header className="mb-8">
        <h1 className="auth-card__title">{title}</h1>
        {subtitle && <p className="auth-card__subtitle">{subtitle}</p>}
      </header>
      {children}
      {footer && <div className="auth-card__footer">{footer}</div>}
    </section>
  );
}

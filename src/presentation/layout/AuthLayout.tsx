import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { LogoMark } from '@/presentation/components/Logo';
import { CLIENT_HOME } from '@/presentation/navigation';
import { hideBootSplash } from '@/presentation/motion/boot-splash';
import { CompassCursor } from '@/presentation/motion/CompassCursor';
import { ParticleBackdrop } from '@/presentation/motion/ParticleBackdrop';
import { useGoatMotion } from '@/presentation/motion/goat-motion';
import { ThemeToggle } from '@/presentation/theme/ThemeToggle';
import './auth-layout.css';

/**
 * Khung app đăng nhập (GOAT-DESIGN.md §7 "Access shell"): một cột căn giữa tối đa 720px trên nền canvas, logo phía
 * trên thẻ. Khung tự cuộn nên cuộn mượt gắn vào nó; nền sóng hạt + cầu hạt 3D nằm dưới nội dung.
 */
export function AuthLayout() {
  const shell = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  useGoatMotion(shell, shell);

  useEffect(() => {
    hideBootSplash();
  }, []);

  return (
    <>
      <div ref={shell} className="auth-shell">
        <div className="auth-shell__content">
          <a href={CLIENT_HOME} className="auth-lockup" aria-label="GoatCompass – về trang chủ">
            <LogoMark className="h-14 w-auto sm:h-20" />
            <span className="auth-lockup__word">
              Goat<span>Compass</span>
            </span>
          </a>
          <main id="main" className="w-full min-w-0">
            <div key={pathname} className="goat-page">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      <ParticleBackdrop variant="wave" className="auth-backdrop-wave" />
      <ParticleBackdrop variant="sphere" className="auth-backdrop-sphere" />
      <ThemeToggle className="auth-theme-toggle" />
      <CompassCursor />
    </>
  );
}

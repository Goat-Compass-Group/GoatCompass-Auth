import { ArrowLeft, BookOpenCheck, Ruler, Target, TrendingUp } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import { ContourBackdrop } from '@/presentation/components/Decor';
import { Logo } from '@/presentation/components/Logo';
import { CLIENT_HOME } from '@/presentation/navigation';
import { ThemeToggle } from '@/presentation/theme/ThemeToggle';
import './auth-layout.css';

const JOURNEY = [
  { icon: Target, title: 'Chọn nghề bạn muốn', text: 'Xem nghề cần kỹ năng gì, ở mức nào.' },
  { icon: Ruler, title: 'Tự đánh giá', text: 'Biết mình đang ở đâu trên thang 4 mức.' },
  { icon: TrendingUp, title: 'Học đúng thứ còn thiếu', text: 'Ưu tiên kỹ năng học nhanh trong 4 tuần.' },
];

/**
 * Khung app đăng nhập (docs/COMPASS-DESIGN.md §7): cột form trên nền giấy; màn rộng có thêm bảng navy kể hành trình.
 */
export function AuthLayout() {
  const { pathname } = useLocation();

  return (
    <div className="auth">
      <div className="auth__main">
        <header className="auth__top">
          <a href={CLIENT_HOME} className="no-underline" aria-label="GoatCompass – trang chủ">
            <Logo />
          </a>
          <div className="flex items-center gap-2">
            <a href={CLIENT_HOME} className="btn btn-ghost max-sm:hidden">
              <ArrowLeft aria-hidden="true" /> Trang chủ
            </a>
            <ThemeToggle />
          </div>
        </header>
        <main id="main" className="auth__content">
          <div key={pathname} className="c-page w-full">
            <Outlet />
          </div>
        </main>
        <footer className="auth__foot">© {new Date().getFullYear()} GoatCompass · Trợ lý nghề nghiệp AI</footer>
      </div>

      <aside className="auth__story" aria-label="GoatCompass giúp gì cho bạn">
        <ContourBackdrop className="absolute inset-0 -z-10 h-full w-full text-white opacity-[.07]" />
        <p className="t-overline m-0 text-north">Hành trình của bạn</p>
        <h2 className="mt-4 mb-0 max-w-[16ch] text-[clamp(30px,3vw,42px)] font-bold tracking-[-0.03em] leading-[1.12]">
          Mỗi nghề là một điểm đến. Chúng tôi chỉ đường.
        </h2>
        <ol className="m-0 mt-10 grid list-none gap-6 p-0">
          {JOURNEY.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-[14px] bg-white/8 text-north">
                <step.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <strong className="block text-[16px]">{i + 1}. {step.title}</strong>
                <span className="text-[15px] text-white/70">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-auto mb-0 flex items-center gap-2 pt-10 text-[14px] text-white/60">
          <BookOpenCheck className="h-4 w-4 text-north" aria-hidden="true" />
          Kỹ năng lấy từ từ điển chuẩn hoá theo ESCO / O*NET, không bịa.
        </p>
      </aside>
    </div>
  );
}

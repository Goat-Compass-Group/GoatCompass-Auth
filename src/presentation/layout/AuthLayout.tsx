import { ArrowLeft, CircleCheck } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { Logo, LogoMark } from '@/presentation/components/Logo';
import { CLIENT_HOME } from '@/presentation/navigation';

const HIGHLIGHTS = [
  'Biết mình thiếu kỹ năng gì so với tin tuyển dụng',
  'Lộ trình học 4 tuần từ nguồn đã chọn lọc',
  'Nhu cầu kỹ năng trên thị trường theo từng ngành',
];

/** Bố cục app auth: cột thương hiệu bên trái (màn hình lớn), form bên phải. */
export function AuthLayout() {
  return (
    <div className="flex min-h-screen">
      <aside className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-gradient-to-br from-primary-strong via-primary-strong to-primary p-12 text-white lg:flex">
        <LogoMark className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 opacity-10" />
        <a href={CLIENT_HOME} className="flex items-center gap-2 text-xl font-bold" aria-label="GoatCompass – trang chủ">
          <LogoMark className="h-10 w-10" />
          GoatCompass
        </a>
        <div className="relative">
          <h2 className="max-w-md text-3xl font-bold leading-tight">
            Biết mình thiếu gì, <span className="text-gold">học gì trong 4&nbsp;tuần</span>
          </h2>
          <ul className="mt-8 space-y-3 text-white/85">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/60">© {new Date().getFullYear()} GoatCompass · Trợ lý nghề nghiệp AI</p>
      </aside>

      <div className="flex flex-1 flex-col bg-white">
        <header className="flex items-center justify-between px-4 py-4 sm:px-8">
          <a href={CLIENT_HOME} className="lg:invisible" aria-label="GoatCompass – trang chủ">
            <Logo />
          </a>
          <a href={CLIENT_HOME} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Về trang chủ
          </a>
        </header>
        <main className="flex flex-1 items-start justify-center px-4 pb-12 pt-4 sm:items-center sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

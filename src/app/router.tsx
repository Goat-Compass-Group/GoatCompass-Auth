import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom';
import { AuthLayout } from '@/presentation/layout/AuthLayout';
import { LoginPage } from '@/presentation/pages/auth/LoginPage';
import { RegisterPage } from '@/presentation/pages/auth/RegisterPage';
import { VerifyPage } from '@/presentation/pages/auth/VerifyPage';
import { ForgotPasswordPage } from '@/presentation/pages/auth/ForgotPasswordPage';

/** Đường dẫn lạ về trang đăng nhập, giữ nguyên query (?redirect=...). */
function ToLogin() {
  const { search } = useLocation();
  return <Navigate to={`/login${search}`} replace />;
}

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/verify', element: <VerifyPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '*', element: <ToLogin /> },
    ],
  },
]);

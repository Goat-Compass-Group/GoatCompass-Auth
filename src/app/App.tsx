import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { AuthGatewayProvider } from '@/application/auth';
import { HttpAuthGateway } from '@/infrastructure/auth/http-auth.gateway';
import { router } from '@/app/router';

/** Composition root: nơi DUY NHẤT nối port của application với adapter của infrastructure. */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false },
  },
});

const authGateway = new HttpAuthGateway();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthGatewayProvider gateway={authGateway}>
        <RouterProvider router={router} />
      </AuthGatewayProvider>
    </QueryClientProvider>
  );
}

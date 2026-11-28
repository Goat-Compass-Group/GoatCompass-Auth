export const environment = {
  production: import.meta.env.PROD,
  apiUrl: (import.meta.env.VITE_API_URL ?? 'http://localhost:8081').replace(/\/+$/, ''),
  clientUrl: (import.meta.env.VITE_CLIENT_URL ?? 'http://localhost:5173').replace(/\/+$/, ''),
};
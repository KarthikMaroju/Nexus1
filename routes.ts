export const ROUTES = {
  LOGIN: "/login",
  REGISTER: "/register",
  VERIFY_EMAIL: "/verify-email",
  OAUTH_CALLBACK: "/oauth2/callback",
  DASHBOARD: "/dashboard",
  UNAUTHORIZED: "/unauthorized",
} as const;

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api/v1";

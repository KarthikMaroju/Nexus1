import { apiClient } from "./axiosInstance";
import type { AuthResponse, LoginRequest, RegisterRequest, UserResponse } from "../types/auth.types";

export const authService = {
  async register(payload: RegisterRequest): Promise<UserResponse> {
    const { data } = await apiClient.post<{ user: UserResponse }>("/auth/register", payload);
    return data.user;
  },

  async login(payload: LoginRequest): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);
    return data;
  },

  async refresh(): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>("/auth/refresh");
    return data;
  },

  async logout(): Promise<void> {
    await apiClient.post("/auth/logout");
  },

  async verifyEmail(token: string): Promise<void> {
    await apiClient.get("/auth/verify-email", { params: { token } });
  },
};

import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "../constants/routes";
import { store } from "../store/store";
import { accessTokenRefreshed, sessionCleared } from "../store/slices/authSlice";
import type { AuthResponse } from "../types/auth.types";

// withCredentials is required so the httpOnly refresh-token cookie is sent
// on /auth/refresh and /auth/logout without any JS ever touching it.
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

apiClient.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

let isRefreshing = false;
let pendingQueue: Array<(token: string | null) => void> = [];

function resolvePendingQueue(token: string | null) {
  pendingQueue.forEach((resolve) => resolve(token));
  pendingQueue = [];
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableConfig | undefined;

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    // Never attempt to "refresh the refresh call" itself.
    if (originalRequest.url?.includes("/auth/refresh")) {
      store.dispatch(sessionCleared());
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push((token) => {
          if (!token) {
            reject(error);
            return;
          }
          originalRequest.headers.set("Authorization", `Bearer ${token}`);
          resolve(apiClient(originalRequest));
        });
      });
    }

    isRefreshing = true;
    try {
      const { data } = await apiClient.post<AuthResponse>("/auth/refresh");
      store.dispatch(accessTokenRefreshed({ accessToken: data.accessToken }));
      resolvePendingQueue(data.accessToken);
      originalRequest.headers.set("Authorization", `Bearer ${data.accessToken}`);
      return apiClient(originalRequest);
    } catch (refreshError) {
      resolvePendingQueue(null);
      store.dispatch(sessionCleared());
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/authService";
import { useAppDispatch } from "../hooks/useAppSelector";
import { credentialsReceived, sessionCleared } from "../store/slices/authSlice";
import { ROUTES } from "../constants/routes";
import type { LoginRequest, RegisterRequest } from "../types/auth.types";

export function useLogin() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: LoginRequest) => authService.login(payload),
    onSuccess: (data) => {
      dispatch(credentialsReceived({ user: data.user, accessToken: data.accessToken }));
      navigate(ROUTES.DASHBOARD);
    },
  });
}

export function useRegister() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: RegisterRequest) => authService.register(payload),
    onSuccess: () => {
      navigate(ROUTES.LOGIN, { state: { justRegistered: true } });
    },
  });
}

export function useLogout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      dispatch(sessionCleared());
      navigate(ROUTES.LOGIN);
    },
  });
}

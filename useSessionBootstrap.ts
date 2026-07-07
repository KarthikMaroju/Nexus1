import { useEffect } from "react";
import { useAppDispatch } from "./useAppSelector";
import { credentialsReceived, initializationFinished } from "../store/slices/authSlice";
import { authService } from "../services/authService";

export function useSessionBootstrap() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    authService
      .refresh()
      .then((data) => {
        dispatch(credentialsReceived({ user: data.user, accessToken: data.accessToken }));
      })
      .catch(() => {
        // No valid refresh cookie — user simply isn't logged in yet.
        dispatch(initializationFinished());
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

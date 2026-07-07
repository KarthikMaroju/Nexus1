import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch } from "../../hooks/useAppSelector";
import { credentialsReceived } from "../../store/slices/authSlice";
import { authService } from "../../services/authService";
import { ROUTES } from "../../constants/routes";

/**
 * The backend's OAuth2SuccessHandler redirects here with ?accessToken=...
 * and has already set the httpOnly refresh cookie. We don't get the user
 * profile in the redirect (keeping the URL short-lived and tokenless of
 * PII), so we immediately call /auth/refresh to rotate in a fresh pair and
 * receive the full user object in the same round trip.
 */
export default function OAuth2CallbackPage() {
  const [searchParams] = useSearchParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const accessToken = searchParams.get("accessToken");

    if (!accessToken) {
      navigate(`${ROUTES.LOGIN}?error=oauth_failed`);
      return;
    }

    authService
      .refresh()
      .then((data) => {
        dispatch(credentialsReceived({ user: data.user, accessToken: data.accessToken }));
        navigate(ROUTES.DASHBOARD);
      })
      .catch(() => navigate(`${ROUTES.LOGIN}?error=oauth_failed`));
  }, [dispatch, navigate, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas">
      <p className="font-body text-ink/60">Signing you in…</p>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { authService } from "../../services/authService";
import { ROUTES } from "../../constants/routes";

type VerificationState = "verifying" | "success" | "error";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [state, setState] = useState<VerificationState>("verifying");

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      setState("error");
      return;
    }

    authService
      .verifyEmail(token)
      .then(() => setState("success"))
      .catch(() => setState("error"));
  }, [searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-6">
      <div className="max-w-sm text-center">
        {state === "verifying" && <p className="font-body text-ink/60">Verifying your email…</p>}

        {state === "success" && (
          <>
            <h1 className="font-display text-2xl font-semibold text-ink">Email verified</h1>
            <p className="mt-2 text-sm text-ink/60 font-body">You can now sign in to your account.</p>
            <Link to={ROUTES.LOGIN} className="mt-6 inline-block text-primary font-medium hover:underline">
              Go to sign in
            </Link>
          </>
        )}

        {state === "error" && (
          <>
            <h1 className="font-display text-2xl font-semibold text-ink">Verification link invalid or expired</h1>
            <p className="mt-2 text-sm text-ink/60 font-body">
              Please request a new verification email from the sign-in page.
            </p>
            <Link to={ROUTES.LOGIN} className="mt-6 inline-block text-primary font-medium hover:underline">
              Back to sign in
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

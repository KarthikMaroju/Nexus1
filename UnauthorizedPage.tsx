import { Link } from "react-router-dom";
import { ROUTES } from "../constants/routes";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-6">
      <div className="max-w-sm text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">You don&apos;t have access to this page</h1>
        <p className="mt-2 text-sm text-ink/60 font-body">
          Your account role doesn&apos;t include permission for this section.
        </p>
        <Link to={ROUTES.DASHBOARD} className="mt-6 inline-block text-primary font-medium hover:underline">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}

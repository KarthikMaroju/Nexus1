import { useAppSelector } from "../hooks/useAppSelector";
import { useLogout } from "../api/useAuth";
import Button from "../components/Button";

export default function DashboardPage() {
  const user = useAppSelector((state) => state.auth.user);
  const logoutMutation = useLogout();

  return (
    <div className="min-h-screen bg-canvas p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink">
              Welcome, {user?.firstName}
            </h1>
            <p className="text-sm text-ink/60 font-body mt-1">
              {user?.email} · {user?.roles.join(", ")}
            </p>
          </div>
          <div className="w-32">
            <Button onClick={() => logoutMutation.mutate()} isLoading={logoutMutation.isPending}>
              Sign out
            </Button>
          </div>
        </div>

        <div className="mt-10 rounded-lg border border-border bg-white p-6">
          <p className="font-body text-sm text-ink/60">
            This is the Sprint 1 placeholder dashboard — it confirms the full JWT + refresh-token
            + OAuth2 flow is working end to end. Attendance, leave, projects, and role-specific
            dashboards land in Sprint 2 onward.
          </p>
        </div>
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "../hooks/useAppSelector";
import { ROUTES } from "../constants/routes";
import type { RoleName } from "../types/auth.types";

interface RoleGuardProps {
  allowedRoles: RoleName[];
  children: ReactNode;
}

export default function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const user = useAppSelector((state) => state.auth.user);

  const hasAccess = user?.roles.some((role) => allowedRoles.includes(role)) ?? false;

  if (!hasAccess) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  return <>{children}</>;
}

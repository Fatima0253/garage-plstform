import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Spinner } from "@fluentui/react-components";
import { useSession } from "../auth";

export function RequireAuth({
  children,
  role,
}: {
  children: ReactNode;
  role?: "GARAGE_OWNER" | "ADMIN";
}) {
  const { data, isPending } = useSession();
  const location = useLocation();
  if (isPending) return <Spinner label="Loading…" />;
  if (!data) return <Navigate to="/signin" state={{ from: location }} replace />;
  if (role && (data.user as { role?: string }).role !== role) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

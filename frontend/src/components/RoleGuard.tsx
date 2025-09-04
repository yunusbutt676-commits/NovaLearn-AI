import { PropsWithChildren } from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { RootState } from "../redux/store";
import { Role } from "../redux/slices/authSlice";

export default function RoleGuard({ role, children }: PropsWithChildren & { role: Role | Role[] }) {
  const { user } = useSelector((s: RootState) => s.auth);
  const allowed = Array.isArray(role) ? role.includes(user?.role as Role) : user?.role === role;
  if (!user || !allowed) return <Navigate to="/" replace />;
  return <>{children}</>;
}

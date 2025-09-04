import { PropsWithChildren } from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import type { RootState } from "../redux/store";

interface ProtectedRouteProps extends PropsWithChildren {
  role?: "admin" | "student"; // optional role restriction
}

export default function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  const { token, user } = useSelector((state: RootState) => state.auth);

  // Not logged in → redirect to login
  if (!token) return <Navigate to="/login" replace />;

  // Role restricted → redirect to home if role mismatch
  if (role && user?.role !== role) return <Navigate to="/" replace />;

  return <>{children}</>;
}

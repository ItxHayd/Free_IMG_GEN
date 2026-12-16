import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";

interface Props {
  children: ReactNode;
}

/**
 * The gate for the studio. Auth state comes from AuthProvider, which owns the JWT in
 * localStorage — so a Google sign-in that stored a real token passes, and a refresh
 * keeps the session instead of bouncing the user to /login.
 */
const ProtectedRoute = ({ children }: Props) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

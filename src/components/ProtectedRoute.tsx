import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { isSafeRedirect } from "../utils/isSafeRedirect";
import type { ReactNode } from "react";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div>Cargando...</div>;
  }

  if (!isAuthenticated) {
    const safePath = isSafeRedirect(location.pathname)
      ? encodeURIComponent(location.pathname)
      : "";
    return (
      <Navigate
        to={`/iniciar-sesion?redirect=${safePath}`}
        replace
      />
    );
  }

  return <>{children}</>;
}

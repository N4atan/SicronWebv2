import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import type { UserRole } from "../../interfaces";
import Loading from "../Loading/Loading";

interface ProtectedRouteProps {
    /** Papéis com acesso. Sem a lista, basta estar logado. */
    allowedRoles?: UserRole[];
    children?: ReactNode;
}

export default function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) return <Loading />;

    // Não logado: vai para o login e volta para cá depois.
    if (!user) {
        return <Navigate to="/entrar" replace state={{ from: location.pathname }} />;
    }

    // Logado sem permissão: volta para o início.
    if (allowedRoles && (!user.role || !allowedRoles.includes(user.role))) {
        return <Navigate to="/" replace />;
    }

    return children ? <>{children}</> : <Outlet />;
}

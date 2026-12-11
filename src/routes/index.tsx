import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import App from "../App";
import PageAuthentication from "../pages/Page-Authentication";
import PageONG from "../pages/Page-ONG";
import PageParticipe from "../pages/Page-Participe";
import ExploreOngs from "../pages/ExploreOngs/ExploreOngs";
import PageNotFound from "../pages/Page-NotFound";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import Loading from "../components/Loading/Loading";
import { UserRole } from "../interfaces";

// Páginas de usuário logado são carregadas sob demanda (o visitante não baixa os painéis).
const PagePerfil = lazy(() => import("../pages/Page-Perfil"));
const PageSolicitarCadastro = lazy(() => import("../pages/Page-SolicitarCadastro"));
const DashboardONG = lazy(() => import("../pages/Dashboard-ONG/Dashboard-ONG"));
const DashboardSupplier = lazy(() => import("../pages/Dashboard-Supplier/Dashboard-Supplier"));
const DashboardAdmin = lazy(() => import("../pages/Dashboard-Admin/Dashboard-Admin"));

export default function AppRoutes() {
    return (
        <Suspense fallback={<Loading />}>
            <Routes>
                {/* Públicas */}
                <Route path="/" element={<App />} />
                <Route path="/entrar" element={<PageAuthentication />} />
                <Route path="/ongs" element={<ExploreOngs />} />
                <Route path="/participe" element={<PageParticipe />} />
                <Route path="/perfil/ong" element={<PageONG />} />
                <Route path="/perfil/user" element={<PagePerfil />} />
                <Route path="/perfil" element={<PagePerfil />} />

                {/* Exigem login */}
                <Route
                    path="/perfil/me"
                    element={<ProtectedRoute><PagePerfil isMe /></ProtectedRoute>}
                />
                <Route
                    path="/cadastro/ong"
                    element={<ProtectedRoute><PageSolicitarCadastro type="ngo" /></ProtectedRoute>}
                />
                <Route
                    path="/cadastro/supplier"
                    element={<ProtectedRoute><PageSolicitarCadastro type="supplier" /></ProtectedRoute>}
                />

                {/* Painéis por perfil */}
                <Route
                    path="/dashboard/admin"
                    element={
                        <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                            <DashboardAdmin />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dashboard/ong"
                    element={
                        <ProtectedRoute allowedRoles={[UserRole.NGO_MANAGER, UserRole.ADMIN]}>
                            <DashboardONG />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dashboard/supplier"
                    element={
                        <ProtectedRoute allowedRoles={[UserRole.SUPPLIER_MANAGER, UserRole.ADMIN]}>
                            <DashboardSupplier />
                        </ProtectedRoute>
                    }
                />

                <Route path="*" element={<PageNotFound />} />
            </Routes>
        </Suspense>
    );
}

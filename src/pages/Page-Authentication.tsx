import { Navigate, useLocation } from "react-router-dom";
import AuthenticationForm from "../components/Forms/Authentication/Authentication";
import illustrationUrl from "../assets/images/Charity-rafiki.svg";
import { useAuth } from "../contexts/AuthContext";
import "./Page-Authentication.css";

export default function PageAuthentication() {
    const { user, loading } = useAuth();
    const location = useLocation();
    const redirectTo = (location.state as { from?: string } | null)?.from || '/perfil/me';

    // Quem já está logado não precisa ver o login de novo.
    if (!loading && user) return <Navigate to={redirectTo} replace />;

    return (
        <div className="auth-page-wrapper">
            <div className="auth-main-container">
                <div className="auth-illustration-side" aria-hidden="true">
                    <img src={illustrationUrl} alt="" style={{ width: "80%", height: "100%" }} />
                </div>

                <div className="auth-form-side">
                    <div className="auth-form-wrapper">
                        <AuthenticationForm />
                    </div>
                </div>
            </div>
        </div>
    )
}

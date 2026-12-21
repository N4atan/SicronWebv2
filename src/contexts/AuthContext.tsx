import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { LoginPayload, User } from "../interfaces";
import { loginRequest, logoutRequest, checkAuthRequest } from "../services/auth.service";

interface AuthContextData {
    signed: boolean;
    user: User | null;
    loading: boolean;
    signIn: (data: LoginPayload) => Promise<void>;
    signOut: () => Promise<void>;
    /** Recarrega o usuário da sessão (ex.: depois que o papel dele muda no backend). */
    refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = useCallback(async () => {
        const profile = await checkAuthRequest();
        setUser(profile);
        return profile;
    }, []);

    // Ao abrir/recarregar a página, verifica se já existe sessão (cookie).
    useEffect(() => {
        refreshUser().finally(() => setLoading(false));
    }, [refreshUser]);

    const signIn = async (data: LoginPayload) => {
        await loginRequest(data);

        const profile = await refreshUser();
        if (!profile) {
            throw new Error("Login realizado, mas não foi possível carregar seus dados. Tente novamente.");
        }
    };

    const signOut = async () => {
        await logoutRequest();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ signed: !!user, user, loading, signIn, signOut, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

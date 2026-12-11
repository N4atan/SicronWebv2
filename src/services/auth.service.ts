import { api, AxiosHandleError } from "./api";
import type { LoginPayload, User } from "../interfaces";

export const loginRequest = async (data: LoginPayload): Promise<void> => {
    try {
        await api.post('/users/auth/login', data);
    } catch (error) {
        throw new Error(AxiosHandleError(error, 'Erro ao realizar login'));
    }
};

export const logoutRequest = async (): Promise<void> => {
    try {
        await api.post('/users/auth/logout');
    } catch (error) {
        console.error("Erro ao deslogar", error);
    }
};

/** Retorna o usuário da sessão atual (cookie) ou null se não estiver logado. */
export const checkAuthRequest = async (): Promise<User | null> => {
    try {
        const response = await api.post('/users/auth/check');
        return response.data;
    } catch {
        return null;
    }
};

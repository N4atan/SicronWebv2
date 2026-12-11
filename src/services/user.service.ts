import { api, AxiosHandleError } from "./api";
import type { User } from "../interfaces";

export let errorUserService: string;

export const getAll = async (filters?: Record<string, string>): Promise<User[]> => {
    try {
        const response = await api.get('/users', { params: filters });
        return response.data?.users || [];
    } catch (error) {
        AxiosHandleError(error, 'Erro ao buscar usuários');
        return [];
    }
}

export const registerUser = async (newUser: Partial<User>): Promise<boolean> => {
    try {
        await api.post('/users', newUser);
        return true;
    } catch (error: unknown) {
        errorUserService = AxiosHandleError(error, 'Erro ao cadastrar usuário');
        return false;
    }
}

export const updateUser = async (uuidOrId: number | string, data: Partial<User>): Promise<boolean> => {
    try {
        await api.patch(`/users/${uuidOrId}`, data);
        return true;
    } catch (error) {
        errorUserService = AxiosHandleError(error, 'Erro ao atualizar usuário');
        return false;
    }
}

export const deleteUser = async (uuidOrId: number | string): Promise<boolean> => {
    try {
        await api.delete(`/users/${uuidOrId}`);
        return true;
    } catch (error) {
        errorUserService = AxiosHandleError(error, 'Erro ao deletar usuário');
        return false;
    }
}

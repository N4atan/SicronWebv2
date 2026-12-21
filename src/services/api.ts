import axios, { type AxiosRequestConfig } from 'axios';

// Todas as chamadas passam por /api: em dev o Vite faz o proxy (vite.config.ts)
// e em produção a Vercel reescreve para o backend (vercel.json).
export const api = axios.create({
    baseURL: '/api',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

type RetriableConfig = AxiosRequestConfig & { _retry?: boolean };

const REFRESH_URL = '/users/auth/refresh';

// Se o access token expirou (401), tenta renovar uma vez e repete a requisição.
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config as RetriableConfig | undefined;

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !originalRequest.url?.includes(REFRESH_URL)
        ) {
            originalRequest._retry = true;
            try {
                await api.post(REFRESH_URL);
                return api(originalRequest);
            } catch (refreshError) {
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

/** Extrai a mensagem de erro enviada pelo backend, com uma mensagem padrão de fallback. */
export const AxiosHandleError = (error: unknown, defaultMessage: string): string => {
    console.error(defaultMessage, error);
    if (axios.isAxiosError(error) && error.response?.data?.message) {
        return error.response.data.message;
    }
    return defaultMessage;
};

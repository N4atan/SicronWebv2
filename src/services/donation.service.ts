import { api, AxiosHandleError } from "./api";
import type { DonationPayload, DonationReceipt } from "../interfaces";

export let errorDonationService: string;

export const createDonation = async (payload: DonationPayload): Promise<boolean> => {
    try {
        await api.post('/donations', payload);
        return true;
    } catch (error) {
        errorDonationService = AxiosHandleError(error, 'Erro ao realizar doação');
        return false;
    }
};

/**
 * Lista comprovantes de doação. O backend já restringe o resultado pelo perfil:
 * doador vê as próprias doações, gestor de ONG vê as da sua ONG, admin vê todas.
 */
export const getDonations = async (filters?: { ngo_uuid?: string; user_uuid?: string }): Promise<DonationReceipt[]> => {
    try {
        const response = await api.get('/donations', { params: filters });
        return response.data?.donations || [];
    } catch (error) {
        AxiosHandleError(error, 'Erro ao buscar doações');
        return [];
    }
};

/** Detalhe de um comprovante (inclui a ONG beneficiada). */
export const getDonationByUuid = async (uuid: string): Promise<DonationReceipt | null> => {
    try {
        const response = await api.get(`/donations/${uuid}`);
        return response.data || null;
    } catch (error) {
        AxiosHandleError(error, 'Erro ao buscar comprovante');
        return null;
    }
};

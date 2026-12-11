import { api, AxiosHandleError } from "./api";
import type { Product, NGOProduct } from "../interfaces";

export let errorProductService: string;

export interface CreateNGOProductDTO {
    name: string;
    quantity: number;
    notes?: string;
    supplier_product_id?: string | number;
}

export interface SupplierProductDTO {
    name: string;
    price: number;
    availableQuantity: number;
    avgDeliveryTimeDays: number;
}

// --- Catálogo global (admin) ---

export const getAllProducts = async (nameFilter?: string): Promise<Product[]> => {
    try {
        const params = nameFilter ? { name: nameFilter } : {};
        const response = await api.get('/products', { params });
        return response.data?.products || [];
    } catch (error) {
        AxiosHandleError(error, 'Erro ao buscar produtos');
        return [];
    }
};

export const createProduct = async (data: Partial<Product>): Promise<boolean> => {
    try {
        await api.post('/products', data);
        return true;
    } catch (error) {
        errorProductService = AxiosHandleError(error, 'Erro ao criar produto');
        return false;
    }
};

export const updateProduct = async (productUuid: string, data: Partial<Product>): Promise<boolean> => {
    try {
        await api.patch(`/products/${productUuid}`, data);
        return true;
    } catch (error) {
        errorProductService = AxiosHandleError(error, 'Erro ao atualizar produto');
        return false;
    }
};

export const deleteProduct = async (productUuid: string): Promise<boolean> => {
    try {
        await api.delete(`/products/${productUuid}`);
        return true;
    } catch (error) {
        errorProductService = AxiosHandleError(error, 'Erro ao deletar produto');
        return false;
    }
};

// --- Necessidades da ONG ---

export const addProductToNGO = async (ngoUuid: string, data: CreateNGOProductDTO): Promise<boolean> => {
    try {
        await api.post(`/ngo-products/${ngoUuid}/products`, data);
        return true;
    } catch (error) {
        errorProductService = AxiosHandleError(error, 'Erro ao adicionar necessidade');
        return false;
    }
};

export const updateNGOProduct = async (ngoProductId: string | number, data: Partial<CreateNGOProductDTO>): Promise<boolean> => {
    try {
        await api.patch(`/ngo-products/product/${ngoProductId}`, data);
        return true;
    } catch (error) {
        errorProductService = AxiosHandleError(error, 'Erro ao atualizar necessidade');
        return false;
    }
};

export const removeProductFromNGO = async (ngoProductId: string | number): Promise<boolean> => {
    try {
        await api.delete(`/ngo-products/product/${ngoProductId}`);
        return true;
    } catch (error) {
        errorProductService = AxiosHandleError(error, 'Erro ao remover necessidade');
        return false;
    }
};

/** Necessidades de ONGs que usam ofertas deste fornecedor. */
export const getPartnerCampaigns = async (supplierUuid: string): Promise<NGOProduct[]> => {
    try {
        const response = await api.get(`/ngo-products/supplier/${supplierUuid}`);
        return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
        AxiosHandleError(error, 'Erro ao buscar campanhas parceiras');
        return [];
    }
};

// --- Ofertas do fornecedor ---

export const addSupplierProduct = async (supplierUuid: string, data: SupplierProductDTO): Promise<boolean> => {
    try {
        await api.post(`/supplier-products/${supplierUuid}/products`, data);
        return true;
    } catch (error) {
        errorProductService = AxiosHandleError(error, 'Erro ao adicionar oferta');
        return false;
    }
};

export const updateSupplierProduct = async (supplierProductId: string | number, data: Partial<SupplierProductDTO>): Promise<boolean> => {
    try {
        await api.patch(`/supplier-products/product/${supplierProductId}`, data);
        return true;
    } catch (error) {
        errorProductService = AxiosHandleError(error, 'Erro ao atualizar oferta');
        return false;
    }
};

export const removeSupplierProduct = async (supplierProductId: string | number): Promise<boolean> => {
    try {
        await api.delete(`/supplier-products/product/${supplierProductId}`);
        return true;
    } catch (error) {
        errorProductService = AxiosHandleError(error, 'Erro ao remover oferta');
        return false;
    }
};

// Tipos compartilhados entre front-end e API (espelham as entidades do backend).

/** Status de aprovação de ONGs e fornecedores. O backend usa valores em minúsculo. */
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export const UserRole = {
    USER: 'user',
    ADMIN: 'admin',

    NGO_OWNER: 'ngoOwner',
    NGO_MANAGER: 'ngoManager',
    NGO_EMPLOYER: 'ngoEmployer',

    SUPPLIER_OWNER: 'supplierOwner',
    SUPPLIER_MANAGER: 'supplierManager',
    SUPPLIER_EMPLOYER: 'supplierEmployer',
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

export interface Product {
    id?: number;
    uuid: string;
    name: string;
    description?: string;
    category?: string;
    supplierProducts?: SupplierProduct[];
}

export interface SupplierProduct {
    id: number;
    supplier?: Supplier;
    product?: Product;
    price: number;
    availableQuantity: number;
    avgDeliveryTimeDays: number;
}

export interface NGOProduct {
    id: number;
    quantity: number;
    notes?: string;
    product: Product;
    ngo?: NGO;
    supplierProduct?: SupplierProduct | null;
    active: boolean;
    collected_quantity: number;
}

export interface NGO {
    id?: number;
    uuid?: string;
    name: string;
    trade_name: string;
    cnpj: string;
    area: string;
    description: string;
    local: string;
    phone_number: string;
    contact_email: string;

    wallet?: number | string;
    status?: ApprovalStatus;
    creation_date?: string;

    manager?: User;
    manager_uuid?: string;
    employees?: User[];
    products?: NGOProduct[];
}

export interface Supplier {
    id?: number;
    uuid?: string;
    companyName: string;
    tradeName: string;
    cnpj: string;
    contactEmail: string;

    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    stateRegistration?: string;
    municipalRegistration?: string;

    status?: ApprovalStatus;
    manager_uuid?: string;

    manager?: User;
    employees?: User[];
    products?: SupplierProduct[];
}

export interface User {
    id?: number | string;
    uuid?: string;
    username: string;
    email?: string;
    password?: string;
    role?: UserRole;
    created_at?: string;

    managedNGO?: NGO | null;
    managedSupplier?: Supplier | null;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface DonationItem {
    product_uuid: string;
    quantity: number;
}

export interface DonationPayload {
    ngo_uuid: string;
    items: DonationItem[];
    fileUrl: string;
}

/** Comprovante de doação retornado por GET /donations. */
export interface DonationReceipt {
    id: number;
    uuid: string;
    fileUrl: string;
    amount: number | string;
    donationDate: string;
    ngo?: NGO;
    items?: Array<{ uuid: string; quantity: number; product?: Product }>;
}

/** Item exibido na página da ONG (lista de necessidades e carrinho). */
export interface ViewProduct {
    uuid: string;
    tag: string;
    name: string;
    price: number;
    description: string;
    qtd: number;        // No catálogo: meta da ONG. No carrinho: quantidade escolhida.
    collected?: number; // Quantidade já doada
}

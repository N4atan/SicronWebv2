import type { ApprovalStatus } from "../interfaces";

const LABELS: Record<ApprovalStatus, string> = {
    approved: 'Aprovada',
    pending: 'Pendente',
    rejected: 'Rejeitada',
};

/** Normaliza o status vindo da API (aceita maiúsculas de dados antigos). */
export function normalizeStatus(status?: string | null): ApprovalStatus {
    const value = (status || 'pending').toLowerCase();
    return value === 'approved' || value === 'rejected' ? value : 'pending';
}

export function statusLabel(status?: string | null): string {
    return LABELS[normalizeStatus(status)];
}

export function isApproved(status?: string | null): boolean {
    return normalizeStatus(status) === 'approved';
}

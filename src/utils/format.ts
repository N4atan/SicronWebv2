const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Formata um valor (número ou string decimal da API) como R$. */
export function formatCurrency(value: number | string | undefined | null): string {
    return currency.format(Number(value) || 0);
}

/** Remove acentos e deixa em minúsculo, para buscas por texto. */
export function normalizeText(text: string | undefined | null): string {
    return (text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

import { z } from 'zod';

export const CATEGORIES_OPTIONS = [
    'Alimento',
    'Medicamento',
    'Higiene Pessoal',
    'Limpeza',
    'Roupas',
    'Calçados',
    'Material Escolar',
    'Brinquedos',
    'Cobertores',
    'Móveis',
    'Eletrodomésticos',
    'Utensílios Domésticos',
    'Produtos para Bebê',
    'Produtos para Idosos',
    'Ração para Animais',
    'Equipamentos de Saúde',
    'Outros'
] as const;

const isCategory = (val: string) => (CATEGORIES_OPTIONS as readonly string[]).includes(val);

export const schema_createProduct = z.object({
    name: z.string().trim().min(3, "Nome deve ter pelo menos 3 caracteres"),
    description: z.string().trim().min(3, "Descrição deve ter pelo menos 3 caracteres").optional().or(z.literal('')),
    category: z.string().refine(isCategory, { message: "Por favor, selecione uma categoria válida" }),
})

export const schema_updateProduct = schema_createProduct.partial();

export const schema_ngoProduct = z.object({
    name: z.string().min(1, "Selecione uma oferta"),
    quantity: z.coerce.number().int("Use um número inteiro").min(1, 'Quantidade mínima é 1'),
    notes: z.string().optional(),
});

export const schema_updateNgoProduct = schema_ngoProduct.partial();

export const schema_supplierProduct = z.object({
    name: z.string().min(1, "Selecione um produto"),
    price: z.coerce.number().min(0.01, 'Preço deve ser maior que zero'),
    availableQuantity: z.coerce.number().int("Use um número inteiro").min(0, 'Quantidade não pode ser negativa'),
    avgDeliveryTimeDays: z.coerce.number().int("Use um número inteiro").min(1, 'O prazo de entrega deve ser de pelo menos 1 dia'),
});

export const schema_updateSupplierProduct = schema_supplierProduct.partial();

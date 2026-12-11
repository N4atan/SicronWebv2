import { z } from 'zod';
import { UserRole } from '../interfaces';

/** Papéis que o admin pode atribuir manualmente pelo painel. */
export const ROLE_OPTIONS = [
    { label: 'Usuário', value: UserRole.USER },
    { label: 'Administrador', value: UserRole.ADMIN },
];

const email = z.string().trim().min(1, "E-mail é obrigatório").email("E-mail inválido");
const password = z.string().min(6, "Senha deve ter pelo menos 6 caracteres");

export const schema_createUser = z.object({
    email,
    username: z.string().trim().min(3, "Nome de usuário deve ter pelo menos 3 caracteres"),
    password,
})

export const schema_updateUser = z.object({
    email,
    username: z.string().trim().min(3, "Nome de usuário deve ter pelo menos 3 caracteres").optional(),
    // Senha vazia = manter a atual.
    password: password.optional().or(z.literal('')),
    role: z.enum([UserRole.USER, UserRole.ADMIN], { message: "Selecione um tipo de usuário válido" }).optional(),
})

export const schema_loginUser = z.object({
    email,
    password: z.string().min(1, "Senha é obrigatória"),
})

import { z } from 'zod';

export const AREAS_OPTIONS = [
    'Assistência Social',
    'Cultura',
    'Saúde',
    'Meio Ambiente',
    'Educação e Pesquisa',
    'Habitação',
    'Desenvolvimento e Defesa de Direitos',
    'Direitos Humanos',
    'Combate à Fome',
    'Segurança Alimentar',
    'Geração de Renda',
    'Emprego e Capacitação Profissional',
    'Inclusão Social',
    'Apoio a Crianças e Adolescentes',
    'Apoio a Idosos',
    'Apoio a Pessoas com Deficiência',
    'Proteção Animal',
    'Esporte e Lazer',
    'Tecnologia e Inovação Social',
    'Cidadania',
    'Outros'
] as const;

const isArea = (val: string) => (AREAS_OPTIONS as readonly string[]).includes(val);

export const schema_ngo = z.object({
    name: z.string().trim().min(3, "A razão social deve ter pelo menos 3 caracteres"),
    trade_name: z.string().trim().min(3, "O nome fantasia deve ter pelo menos 3 caracteres"),
    cnpj: z.string().trim()
        .regex(/^\d+$/, "Utilize apenas números para o CNPJ")
        .length(14, "O CNPJ deve ter 14 números"),
    area: z.string().refine(isArea, { message: "Por favor, selecione uma área de atuação válida" }),
    description: z.string().trim()
        .min(10, "A descrição deve ser detalhada (mínimo 10 caracteres)")
        .max(255, "A descrição deve ter no máximo 255 caracteres"),
    local: z.string().trim()
        .min(3, "Informe a cidade e estado (ex: Curitiba - PR)")
        .max(100, "Máximo de 100 caracteres"),
    phone_number: z.string().trim()
        .min(10, "Informe um telefone válido com DDD")
        .max(15, "Telefone muito longo"),
    contact_email: z.string().trim().email("Insira um endereço de e-mail válido para contato").max(100, "Máximo de 100 caracteres"),
})

export const schema_updateNgo = schema_ngo.partial();

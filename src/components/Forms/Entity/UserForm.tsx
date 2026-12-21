import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import type z from "zod";
import { ROLE_OPTIONS, schema_updateUser } from "../../../utils/userSchemas";
import { UserRole, type User } from "../../../interfaces";
import { errorUserService, updateUser } from "../../../services/user.service";
import { useAuth } from "../../../contexts/AuthContext";
import Input from "../../Inputs/Input/Input";
import { ENTITY_FORM_ID } from "./formId";

type UserFormValues = z.infer<typeof schema_updateUser>;

type Props = {
    initialData: User;
    onSuccess?: () => void;
    onLoading: (isLoading: boolean) => void;
}

function toFormValues(user: User): UserFormValues {
    // O papel só é editável entre os valores que o admin pode atribuir.
    const editableRole = user.role === UserRole.ADMIN || user.role === UserRole.USER ? user.role : undefined;
    return {
        username: user.username ?? '',
        email: user.email ?? '',
        password: '',
        role: editableRole,
    };
}

/** Edição de usuário: o próprio usuário (perfil) ou o admin (painel). */
export default function UserForm({ initialData, onSuccess, onLoading }: Props) {
    const { user } = useAuth();
    const isAdmin = user?.role === UserRole.ADMIN;
    // O papel de gestores de ONG/fornecedor é definido pelo backend ao cadastrar a entidade.
    const canEditRole = isAdmin && toFormValues(initialData).role !== undefined;

    const { control, handleSubmit, reset, formState: { errors } } = useForm<UserFormValues>({
        resolver: zodResolver(schema_updateUser),
        mode: 'all',
        defaultValues: toFormValues(initialData),
    });

    useEffect(() => {
        reset(toFormValues(initialData));
    }, [initialData, reset]);

    const onSubmit = async (data: UserFormValues) => {
        const identifier = initialData.uuid || initialData.id;
        if (!identifier) return alert("Usuário sem identificador para atualização.");

        // Senha em branco = manter a atual. Papel só vai se o admin puder alterá-lo.
        const payload: Partial<User> = { username: data.username, email: data.email };
        if (data.password) payload.password = data.password;
        if (canEditRole && data.role) payload.role = data.role;

        onLoading(true);
        try {
            const success = await updateUser(identifier, payload);
            if (!success) return alert(errorUserService || "Erro ao atualizar usuário");

            alert("Dados atualizados com sucesso!");
            onSuccess?.();
        } finally {
            onLoading(false);
        }
    }

    return (
        <form id={ENTITY_FORM_ID} onSubmit={handleSubmit(onSubmit)} className="form-entity">
            <div className="container-body">
                <Controller
                    control={control}
                    name="username"
                    render={({ field }) => (
                        <Input {...field} variant='default' styleDefault='default' type="text"
                            label="Nome de usuário" autoComplete="username" errorMessage={errors.username?.message} />
                    )}
                />

                <Controller
                    control={control}
                    name="email"
                    render={({ field }) => (
                        <Input {...field} variant='default' styleDefault='default' type="email"
                            label="E-mail" autoComplete="email" errorMessage={errors.email?.message} />
                    )}
                />

                {canEditRole && (
                    <Controller
                        control={control}
                        name="role"
                        render={({ field }) => (
                            <Input {...field} variant='selection' styleDefault='default'
                                label="Tipo de usuário" options={ROLE_OPTIONS} errorMessage={errors.role?.message} />
                        )}
                    />
                )}

                <Controller
                    control={control}
                    name="password"
                    render={({ field }) => (
                        <Input {...field} variant='default' styleDefault='default' type="password"
                            label="Nova senha" placeholder="Deixe em branco para manter a atual"
                            autoComplete="new-password" errorMessage={errors.password?.message} />
                    )}
                />
            </div>
        </form>
    )
}

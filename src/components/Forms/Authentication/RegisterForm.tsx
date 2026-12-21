import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { faEnvelope, faLock, faUser } from "@fortawesome/free-solid-svg-icons";
import type z from "zod";
import { schema_createUser } from "../../../utils/userSchemas";
import { errorUserService, registerUser } from "../../../services/user.service";
import Button from "../../Button/Button";
import Input from "../../Inputs/Input/Input";
import Loading from "../../Loading/Loading";

interface IRegisterFormProps {
    onChangeForm: () => void;
}

export default function RegisterForm({ onChangeForm }: IRegisterFormProps) {
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const {
        handleSubmit,
        formState: { errors, isValid },
        control
    } = useForm({
        resolver: zodResolver(schema_createUser),
        mode: 'all',
        defaultValues: { username: '', email: '', password: '' }
    });

    const handleRegister = async (data: z.infer<typeof schema_createUser>) => {
        setIsLoading(true);
        try {
            const success = await registerUser(data);
            if (!success) {
                alert(errorUserService || "Erro ao realizar cadastro.");
                return;
            }

            alert('Conta criada com sucesso! Agora é só entrar.');
            onChangeForm();
        } finally {
            setIsLoading(false);
        }
    }

    if (isLoading) return <Loading text="Criando sua conta..." />;

    return (
        <form onSubmit={handleSubmit(handleRegister)}>
            <div>
                <h1>Bem-vindo!</h1>
                <p>Veja como é rápido criar a sua conta.</p>
            </div>

            <Controller
                control={control}
                name="username"
                render={({ field }) => (
                    <Input
                        {...field}
                        variant='default'
                        styleDefault='outline-border'
                        type="text"
                        placeholder="Nome de usuário"
                        aria-label="Nome de usuário"
                        autoComplete="username"
                        icon={faUser}
                        errorMessage={errors.username?.message}
                    />
                )}
            />

            <Controller
                control={control}
                name="email"
                render={({ field }) => (
                    <Input
                        {...field}
                        variant='default'
                        styleDefault='outline-border'
                        type="email"
                        placeholder="E-mail"
                        aria-label="E-mail"
                        autoComplete="email"
                        icon={faEnvelope}
                        errorMessage={errors.email?.message}
                    />
                )}
            />

            <Controller
                control={control}
                name="password"
                render={({ field }) => (
                    <Input
                        {...field}
                        variant='default'
                        styleDefault='outline-border'
                        type="password"
                        placeholder="Senha"
                        aria-label="Senha"
                        autoComplete="new-password"
                        icon={faLock}
                        errorMessage={errors.password?.message}
                    />
                )}
            />

            <Button
                variant='primary'
                text='Criar minha conta'
                type='submit'
                disabled={!isValid}
            />

            <Button
                variant='secondary'
                text='Já possui uma conta?'
                type='button'
                onClick={onChangeForm}
            />
        </form>
    )
}

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, useNavigate } from "react-router-dom";
import { faEnvelope, faLock } from "@fortawesome/free-solid-svg-icons";
import type z from "zod";
import { schema_loginUser } from "../../../utils/userSchemas";
import { useAuth } from "../../../contexts/AuthContext";
import Button from "../../Button/Button";
import Input from "../../Inputs/Input/Input";
import Loading from "../../Loading/Loading";

interface ILoginFormProps {
    onChangeForm: () => void;
}

export default function LoginForm({ onChangeForm }: ILoginFormProps) {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const { signIn } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Página que o usuário tentou abrir antes de ser mandado para o login.
    const redirectTo = (location.state as { from?: string } | null)?.from || '/perfil/me';

    const {
        handleSubmit,
        formState: { errors, isValid },
        control
    } = useForm({
        resolver: zodResolver(schema_loginUser),
        mode: 'all',
        defaultValues: { email: '', password: '' }
    });

    const handleLoginSubmit = async (data: z.infer<typeof schema_loginUser>) => {
        setIsLoading(true);
        try {
            await signIn(data);
            navigate(redirectTo, { replace: true });
        } catch (error: unknown) {
            alert(error instanceof Error ? error.message : "Erro ao realizar login.");
            setIsLoading(false);
        }
    }

    if (isLoading) return <Loading text="Entrando..." />;

    return (
        <form onSubmit={handleSubmit(handleLoginSubmit)}>
            <div>
                <h1>Bem-vindo de volta!</h1>
                <p className="subtitle-form">Insira suas credenciais para acessar sua conta.</p>
            </div>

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
                        autoComplete="current-password"
                        icon={faLock}
                        errorMessage={errors.password?.message}
                    />
                )}
            />

            <Button
                variant='primary'
                text='Entrar na minha conta'
                type='submit'
                disabled={!isValid}
            />

            <Button
                variant='secondary'
                text='Ainda não possui uma conta?'
                type='button'
                onClick={onChangeForm}
            />
        </form>
    )
}

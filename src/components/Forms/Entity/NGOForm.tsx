import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { faBuildingNgo, faEnvelope, faIdCard, faPhone, faStore, faTreeCity } from "@fortawesome/free-solid-svg-icons";
import type z from "zod";
import { UserRole, type NGO } from "../../../interfaces";
import { useAuth } from "../../../contexts/AuthContext";
import { schema_ngo } from "../../../utils/ngoSchemas";
import { AREAS_OPTIONS } from "../../../utils/options";
import { errorOngService, registerOng, updateOng } from "../../../services/ong.service";
import Input from "../../Inputs/Input/Input";
import { ENTITY_FORM_ID } from "./formId";

type NGOFormValues = z.infer<typeof schema_ngo>;

type Props = {
    /** Com initialData o formulário edita a ONG; sem, cria uma nova solicitação. */
    initialData?: NGO;
    onSuccess?: () => void;
    onLoading: (isLoading: boolean) => void;
}

function toFormValues(ngo?: NGO): NGOFormValues {
    return {
        name: ngo?.name ?? '',
        trade_name: ngo?.trade_name ?? '',
        cnpj: ngo?.cnpj ?? '',
        area: ngo?.area ?? '',
        description: ngo?.description ?? '',
        local: ngo?.local ?? '',
        phone_number: ngo?.phone_number ?? '',
        contact_email: ngo?.contact_email ?? '',
    };
}

export default function NGOForm({ initialData, onSuccess, onLoading }: Props) {
    const { user } = useAuth();
    const isEditing = !!initialData;
    // Razão social e CNPJ só podem ser alterados pelo admin depois do cadastro.
    const lockLegalData = isEditing && user?.role !== UserRole.ADMIN;

    const { control, handleSubmit, reset, formState: { errors } } = useForm<NGOFormValues>({
        resolver: zodResolver(schema_ngo),
        mode: 'all',
        defaultValues: toFormValues(initialData),
    });

    useEffect(() => {
        if (initialData) reset(toFormValues(initialData));
    }, [initialData, reset]);

    const onSubmit = async (data: NGOFormValues) => {
        onLoading(true);
        try {
            if (isEditing) {
                const identifier = initialData?.uuid;
                if (!identifier) return alert("ONG sem identificador para atualização.");

                const success = await updateOng(identifier, data);
                if (!success) return alert(errorOngService || "Erro ao atualizar ONG");
                alert("ONG atualizada com sucesso!");
            } else {
                const success = await registerOng(data);
                if (!success) return alert(errorOngService || "Erro ao cadastrar ONG");
            }

            onSuccess?.();
        } finally {
            onLoading(false);
        }
    }

    return (
        <form id={ENTITY_FORM_ID} className="form-entity" onSubmit={handleSubmit(onSubmit)}>
            <div className="container-body">
                <div className="row-col2">
                    <Controller
                        control={control}
                        name="trade_name"
                        render={({ field }) => (
                            <Input {...field} variant='default' styleDefault='default' type="text"
                                label="Nome Fantasia" icon={faStore} placeholder="Nome popular da ONG"
                                errorMessage={errors.trade_name?.message} />
                        )}
                    />
                    <Controller
                        control={control}
                        name="local"
                        render={({ field }) => (
                            <Input {...field} variant='default' styleDefault='default' type="text"
                                label="Local de Atuação" icon={faTreeCity} placeholder="Cidade - Estado (Ex: São Paulo - SP)"
                                errorMessage={errors.local?.message} />
                        )}
                    />
                </div>

                <div className="row-col2">
                    <Controller
                        control={control}
                        name="name"
                        render={({ field }) => (
                            <Input {...field} variant='default' styleDefault='default' type="text"
                                label="Razão Social" icon={faBuildingNgo} placeholder="Ex: Associação Esperança"
                                errorMessage={errors.name?.message} disabled={lockLegalData} />
                        )}
                    />
                    <Controller
                        control={control}
                        name="cnpj"
                        render={({ field }) => (
                            <Input {...field} variant='default' styleDefault='default' type="text" inputMode="numeric"
                                label="CNPJ" icon={faIdCard} placeholder="Apenas números"
                                errorMessage={errors.cnpj?.message} disabled={lockLegalData} />
                        )}
                    />
                </div>

                <Controller
                    control={control}
                    name="area"
                    render={({ field }) => (
                        <Input {...field} variant='selection' styleDefault='default'
                            options={AREAS_OPTIONS} label="Área de Atuação" placeholder="Selecione a área principal"
                            errorMessage={errors.area?.message} />
                    )}
                />

                <Controller
                    control={control}
                    name="description"
                    render={({ field }) => (
                        <Input {...field} variant='text-area' styleDefault='default'
                            label="Descrição" maxLength={255}
                            placeholder="Descreva a missão, atividades e público-alvo da ONG (máx. 255 caracteres)"
                            errorMessage={errors.description?.message} />
                    )}
                />

                <div className="row-col2">
                    <Controller
                        control={control}
                        name="phone_number"
                        render={({ field }) => (
                            <Input {...field} variant='default' styleDefault='default' type="tel"
                                label="Telefone de Contato" icon={faPhone} placeholder="(DDD) 90000-0000"
                                errorMessage={errors.phone_number?.message} />
                        )}
                    />
                    <Controller
                        control={control}
                        name="contact_email"
                        render={({ field }) => (
                            <Input {...field} variant='default' styleDefault='default' type="email"
                                label="E-mail de Contato" icon={faEnvelope} placeholder="contato@ong.exemplo.com"
                                errorMessage={errors.contact_email?.message} />
                        )}
                    />
                </div>
            </div>
        </form>
    );
}

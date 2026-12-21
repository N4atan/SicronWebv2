import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { faBuilding, faEarthAmericas, faEnvelope, faEnvelopesBulk, faIdCard, faLandmark, faPhone, faRoad, faStamp, faStore, faTreeCity } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import type z from "zod";
import { UserRole, type Supplier } from "../../../interfaces";
import { useAuth } from "../../../contexts/AuthContext";
import { schema_supplier } from "../../../utils/supplierSchemas";
import { errorSupplierService, registerSupplier, updateSupplier } from "../../../services/supplier.service";
import Input from "../../Inputs/Input/Input";
import { ENTITY_FORM_ID } from "./formId";

type SupplierFormValues = z.infer<typeof schema_supplier>;
type FieldName = keyof SupplierFormValues;

type Props = {
    /** Com initialData o formulário edita o fornecedor; sem, cria uma nova solicitação. */
    initialData?: Supplier;
    onLoading: (isLoading: boolean) => void;
    onSuccess: () => void;
}

type FieldConfig = {
    name: FieldName;
    label: string;
    icon: IconDefinition;
    placeholder: string;
    type?: string;
    /** Só o admin altera depois do cadastro. */
    legal?: boolean;
};

// Campos agrupados em linhas de até 2 colunas.
const ROWS: FieldConfig[][] = [
    [{ name: 'tradeName', label: 'Nome Fantasia', icon: faStore, placeholder: 'Ex: Supermercado Preço Bom' }],
    [
        { name: 'companyName', label: 'Razão Social', icon: faBuilding, placeholder: 'Ex: Supermercado Preço Bom Ltda', legal: true },
        { name: 'cnpj', label: 'CNPJ', icon: faIdCard, placeholder: 'Apenas números', legal: true },
    ],
    [
        { name: 'state', label: 'Estado', icon: faEarthAmericas, placeholder: 'Ex: SP (opcional)' },
        { name: 'city', label: 'Cidade', icon: faTreeCity, placeholder: 'Ex: São Paulo (opcional)' },
    ],
    [
        { name: 'postalCode', label: 'CEP', icon: faEnvelopesBulk, placeholder: 'Ex: 00000-000 (opcional)' },
        { name: 'address', label: 'Endereço', icon: faRoad, placeholder: 'Ex: Rua das Flores, 123 (opcional)' },
    ],
    [
        { name: 'phone', label: 'Telefone', icon: faPhone, placeholder: 'Ex: (11) 99999-9999 (opcional)', type: 'tel' },
        { name: 'contactEmail', label: 'E-mail Comercial', icon: faEnvelope, placeholder: 'Ex: empresa@empresa.com', type: 'email' },
    ],
    [
        { name: 'stateRegistration', label: 'Inscrição Estadual', icon: faStamp, placeholder: 'Ex: 123.456.789.000 (opcional)' },
        { name: 'municipalRegistration', label: 'Inscrição Municipal', icon: faLandmark, placeholder: 'Ex: 123.456.789 (opcional)' },
    ],
];

function toFormValues(supplier?: Supplier): SupplierFormValues {
    return {
        companyName: supplier?.companyName ?? '',
        tradeName: supplier?.tradeName ?? '',
        cnpj: supplier?.cnpj ?? '',
        contactEmail: supplier?.contactEmail ?? '',
        phone: supplier?.phone ?? '',
        address: supplier?.address ?? '',
        city: supplier?.city ?? '',
        state: supplier?.state ?? '',
        postalCode: supplier?.postalCode ?? '',
        stateRegistration: supplier?.stateRegistration ?? '',
        municipalRegistration: supplier?.municipalRegistration ?? '',
    };
}

export default function SupplierForm({ onLoading, onSuccess, initialData }: Props) {
    const { user } = useAuth();
    const isEditing = !!initialData;
    const lockLegalData = isEditing && user?.role !== UserRole.ADMIN;

    const { control, handleSubmit, reset, formState: { errors } } = useForm<SupplierFormValues>({
        resolver: zodResolver(schema_supplier),
        mode: 'all',
        defaultValues: toFormValues(initialData),
    });

    useEffect(() => {
        if (initialData) reset(toFormValues(initialData));
    }, [initialData, reset]);

    const onSubmit = async (data: SupplierFormValues) => {
        onLoading(true);
        try {
            if (isEditing) {
                if (!initialData?.uuid) return alert("Fornecedor sem identificador para atualização.");

                const success = await updateSupplier(initialData.uuid, data);
                if (!success) return alert(errorSupplierService || "Erro ao atualizar fornecedor");
                alert("Fornecedor atualizado com sucesso!");
            } else {
                const success = await registerSupplier(data);
                if (!success) return alert(errorSupplierService || "Erro ao cadastrar fornecedor");
            }

            onSuccess();
        } finally {
            onLoading(false);
        }
    }

    return (
        <form id={ENTITY_FORM_ID} className="form-entity" onSubmit={handleSubmit(onSubmit)}>
            <div className="container-body">
                {ROWS.map((row) => {
                    const fields = row.map((config) => (
                        <Controller
                            key={config.name}
                            name={config.name}
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    variant='default'
                                    styleDefault='default'
                                    type={config.type || 'text'}
                                    label={config.label}
                                    icon={config.icon}
                                    placeholder={config.placeholder}
                                    errorMessage={errors[config.name]?.message}
                                    disabled={config.legal && lockLegalData}
                                />
                            )}
                        />
                    ));

                    return row.length > 1
                        ? <div className="row-col2" key={row[0].name}>{fields}</div>
                        : fields;
                })}
            </div>
        </form>
    )
}

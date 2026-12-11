import { useEffect, useMemo } from "react";
import { Controller, useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { NGOProduct, Product, SupplierProduct } from "../../../interfaces";
import {
    schema_createProduct, schema_updateProduct,
    schema_ngoProduct, schema_updateNgoProduct,
    schema_supplierProduct, schema_updateSupplierProduct,
} from "../../../utils/productSchema";
import {
    createProduct, updateProduct,
    addProductToNGO, updateNGOProduct,
    addSupplierProduct, updateSupplierProduct,
    errorProductService,
} from "../../../services/product.service";
import { formatCurrency } from "../../../utils/format";
import { CATEGORIES_OPTIONS } from "../../../utils/options";
import Input from "../../Inputs/Input/Input";
import { ENTITY_FORM_ID } from "./formId";

export type ProductFormType = 'product' | 'ngoProduct' | 'supplierProduct';

/**
 * Dados iniciais aceitos:
 * - product: Product (catálogo global)
 * - ngoProduct: NGOProduct (necessidade da ONG) ou { name: "Produto::idOferta" } para pré-selecionar uma oferta
 * - supplierProduct: SupplierProduct (oferta do fornecedor)
 */
export type ProductInitialData = Partial<Product> | Partial<NGOProduct> | Partial<SupplierProduct> | { name: string };

type Props = {
    initialData?: ProductInitialData | null;
    typeEntity?: ProductFormType;
    parentUuid?: string;               // UUID da ONG ou do fornecedor (necessário para criar)
    onSuccess?: () => void;
    onLoading: (isLoading: boolean) => void;
    availableOptions?: Product[];
}

type FormValues = {
    name?: string;
    category?: string;
    description?: string;
    quantity?: number | string;
    notes?: string;
    price?: number | string;
    availableQuantity?: number | string;
    avgDeliveryTimeDays?: number | string;
};

// A oferta escolhida para uma necessidade é guardada como "NomeDoProduto::idDaOferta".
const OFFER_SEPARATOR = "::";

function splitOffer(value?: string): { name: string; offerId?: string } {
    if (!value?.includes(OFFER_SEPARATOR)) return { name: value || '' };
    const [name, offerId] = value.split(OFFER_SEPARATOR);
    return { name, offerId };
}

function getSchema(type: ProductFormType, isEditing: boolean) {
    switch (type) {
        case 'ngoProduct': return isEditing ? schema_updateNgoProduct : schema_ngoProduct;
        case 'supplierProduct': return isEditing ? schema_updateSupplierProduct : schema_supplierProduct;
        default: return isEditing ? schema_updateProduct : schema_createProduct;
    }
}

/** Monta os valores do formulário a partir dos dados iniciais (que podem ter o produto aninhado). */
function toFormValues(data?: ProductInitialData | null): FormValues {
    if (!data) return {};
    const record = data as Partial<Product & NGOProduct & SupplierProduct>;
    const nested = record.product;
    return {
        name: nested?.name ?? record.name ?? '',
        category: record.category ?? '',
        description: record.description ?? '',
        quantity: record.quantity ?? '',
        notes: record.notes ?? '',
        price: record.price ?? '',
        availableQuantity: record.availableQuantity ?? '',
        avgDeliveryTimeDays: record.avgDeliveryTimeDays ?? '',
    };
}

export default function ProductForm({ initialData, onSuccess, onLoading, typeEntity = 'product', parentUuid, availableOptions = [] }: Props) {
    const record = initialData as Partial<Product & NGOProduct> | null | undefined;
    // Só é edição se o registro já existe (tem id/uuid). Um { name } sozinho é pré-seleção para criar.
    const identifier = record?.uuid || record?.id;
    const isEditing = !!identifier;

    const { control, handleSubmit, reset, setError, formState: { errors } } = useForm<FormValues>({
        resolver: zodResolver(getSchema(typeEntity, isEditing)) as unknown as Resolver<FormValues>,
        mode: 'all',
        defaultValues: toFormValues(initialData),
    });

    useEffect(() => {
        if (initialData) reset(toFormValues(initialData));
    }, [initialData, reset]);

    // Ofertas de fornecedores disponíveis para virar necessidade da ONG.
    const offers = useMemo(() => {
        if (typeEntity !== 'ngoProduct' || isEditing) return [];
        return availableOptions.flatMap((product) =>
            (product.supplierProducts || []).map((sp) => ({
                id: String(sp.id),
                stock: sp.availableQuantity,
                label: `${product.name} - ${sp.supplier?.tradeName || sp.supplier?.companyName || 'Fornecedor'} (${formatCurrency(sp.price)}) - Disp: ${sp.availableQuantity}`,
                value: `${product.name}${OFFER_SEPARATOR}${sp.id}`,
            }))
        );
    }, [typeEntity, isEditing, availableOptions]);

    const selectedName = useWatch({ control, name: 'name' });
    const selectedOffer = offers.find((offer) => offer.id === splitOffer(selectedName).offerId);
    const maxQuantity = selectedOffer?.stock;

    const submitCreate = async (data: FormValues): Promise<boolean> => {
        switch (typeEntity) {
            case 'product':
                return createProduct({ name: data.name, category: data.category, description: data.description || undefined });

            case 'ngoProduct': {
                if (!parentUuid) { alert("Erro: ONG não informada."); return false; }
                const { name, offerId } = splitOffer(data.name);
                return addProductToNGO(parentUuid, {
                    name,
                    quantity: Number(data.quantity),
                    notes: data.notes || undefined,
                    supplier_product_id: offerId,
                });
            }

            case 'supplierProduct':
                if (!parentUuid) { alert("Erro: fornecedor não informado."); return false; }
                return addSupplierProduct(parentUuid, {
                    name: data.name || '',
                    price: Number(data.price),
                    availableQuantity: Number(data.availableQuantity),
                    avgDeliveryTimeDays: Number(data.avgDeliveryTimeDays),
                });
        }
    };

    const submitUpdate = async (data: FormValues): Promise<boolean> => {
        switch (typeEntity) {
            case 'product':
                return updateProduct(String(identifier), { name: data.name, category: data.category, description: data.description || undefined });

            case 'ngoProduct':
                return updateNGOProduct(String(identifier), { quantity: Number(data.quantity), notes: data.notes });

            case 'supplierProduct':
                return updateSupplierProduct(String(identifier), {
                    price: Number(data.price),
                    availableQuantity: Number(data.availableQuantity),
                    avgDeliveryTimeDays: Number(data.avgDeliveryTimeDays),
                });
        }
    };

    const onSubmit = async (data: FormValues) => {
        // A necessidade não pode pedir mais do que o estoque da oferta escolhida.
        if (maxQuantity !== undefined && Number(data.quantity) > maxQuantity) {
            setError('quantity', { message: `O estoque disponível é de apenas ${maxQuantity} unidades` });
            return;
        }

        onLoading(true);
        try {
            const success = isEditing ? await submitUpdate(data) : await submitCreate(data);
            if (!success) return alert(errorProductService || (isEditing ? "Erro ao atualizar." : "Erro ao criar."));

            alert(isEditing ? "Atualizado com sucesso!" : "Criado com sucesso!");
            onSuccess?.();
        } finally {
            onLoading(false);
        }
    }

    return (
        <form id={ENTITY_FORM_ID} onSubmit={handleSubmit(onSubmit)}>
            <div className="container-body">
                {typeEntity === 'product' && (
                    <>
                        <Controller
                            control={control}
                            name="name"
                            render={({ field }) => (
                                <Input {...field} variant='default' styleDefault='default' type="text"
                                    label="Nome do produto" placeholder="Ex: Cesta Básica, Arroz 5kg..."
                                    errorMessage={errors.name?.message} />
                            )}
                        />
                        <Controller
                            control={control}
                            name="category"
                            render={({ field }) => (
                                <Input {...field} variant='selection' styleDefault='default'
                                    label="Categoria" placeholder="Selecione uma categoria"
                                    options={CATEGORIES_OPTIONS} errorMessage={errors.category?.message} />
                            )}
                        />
                        <Controller
                            control={control}
                            name="description"
                            render={({ field }) => (
                                <Input {...field} variant='text-area' styleDefault='default'
                                    label="Descrição (opcional)" placeholder="Detalhes do produto..."
                                    errorMessage={errors.description?.message} />
                            )}
                        />
                    </>
                )}

                {typeEntity === 'ngoProduct' && (
                    <>
                        <Controller
                            control={control}
                            name="name"
                            render={({ field }) => isEditing ? (
                                <Input {...field} variant='default' styleDefault='default' type="text"
                                    label="Produto" disabled />
                            ) : (
                                <Input {...field} variant='selection' styleDefault='default'
                                    label="Oferta (produto - fornecedor - preço)" placeholder="Escolha uma oferta..."
                                    options={offers} errorMessage={errors.name?.message} />
                            )}
                        />
                        <Controller
                            control={control}
                            name="quantity"
                            render={({ field }) => (
                                <Input {...field} variant='default' styleDefault='default' type="number" min={1} max={maxQuantity}
                                    label={`Quantidade necessária${maxQuantity !== undefined ? ` (máx: ${maxQuantity})` : ''}`}
                                    placeholder="Ex: 10" errorMessage={errors.quantity?.message} />
                            )}
                        />
                        <Controller
                            control={control}
                            name="notes"
                            render={({ field }) => (
                                <Input {...field} variant='text-area' styleDefault='default'
                                    label="Notas / observações" placeholder="Descreva a finalidade do item"
                                    errorMessage={errors.notes?.message} />
                            )}
                        />
                    </>
                )}

                {typeEntity === 'supplierProduct' && (
                    <>
                        <Controller
                            control={control}
                            name="name"
                            render={({ field }) => isEditing ? (
                                <Input {...field} variant='default' styleDefault='default' type="text"
                                    label="Produto" disabled />
                            ) : (
                                <Input {...field} variant='selection' styleDefault='default'
                                    label="Produto" placeholder="Selecione o produto"
                                    options={availableOptions.map((product) => product.name)}
                                    errorMessage={errors.name?.message} />
                            )}
                        />
                        <Controller
                            control={control}
                            name="price"
                            render={({ field }) => (
                                <Input {...field} variant='default' styleDefault='default' type="number" min={0.01} step={0.01}
                                    label="Preço unitário (R$)" placeholder="0.00" errorMessage={errors.price?.message} />
                            )}
                        />
                        <Controller
                            control={control}
                            name="availableQuantity"
                            render={({ field }) => (
                                <Input {...field} variant='default' styleDefault='default' type="number" min={0}
                                    label="Quantidade disponível" placeholder="Ex: 50" errorMessage={errors.availableQuantity?.message} />
                            )}
                        />
                        <Controller
                            control={control}
                            name="avgDeliveryTimeDays"
                            render={({ field }) => (
                                <Input {...field} variant='default' styleDefault='default' type="number" min={1}
                                    label="Prazo de entrega (dias)" placeholder="Ex: 2" errorMessage={errors.avgDeliveryTimeDays?.message} />
                            )}
                        />
                    </>
                )}
            </div>
        </form>
    )
}

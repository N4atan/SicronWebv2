import { useState } from "react";
import Modal from "../../Modal/Modal";
import Loading from "../../Loading/Loading";
import type { User, NGO, Product, Supplier } from "../../../interfaces";
import UserForm from "./UserForm";
import ProductForm, { type ProductInitialData } from "./ProductForm";
import NGOForm from "./NGOForm";
import SupplierForm from "./SupplierForm";
import { ENTITY_FORM_ID } from "./formId";
import './EntityModal.css';

export type EntityModalType = 'user' | 'ong' | 'product' | 'supplier' | 'ngoProduct' | 'supplierProduct';

type Props = {
    title: string;
    typeEntity: EntityModalType;
    /** Registro a editar. Sem ele (ou sem id), o formulário cria um novo. */
    entity?: User | NGO | Supplier | ProductInitialData | null;
    parentUuid?: string;
    availableOptions?: Product[];
    onClose: () => void;
    onRefresh?: () => void;
}

/** Modal genérico que escolhe o formulário certo para cada tipo de entidade. */
export default function EntityModal({ title, entity, typeEntity, parentUuid, availableOptions, onClose, onRefresh }: Props) {
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const handleSuccess = () => {
        onRefresh?.();
        onClose();
    }

    const isProductType = typeEntity === 'product' || typeEntity === 'ngoProduct' || typeEntity === 'supplierProduct';

    return (
        <Modal
            title={title}
            pText="Salvar"
            sText="Cancelar"
            pForm={ENTITY_FORM_ID}
            sEvent={onClose}
            xEvent={onClose}
            isLoading={isLoading}
        >
            {/* O formulário continua montado durante o envio, só fica escondido. */}
            {isLoading && <Loading />}
            <div style={{ display: isLoading ? 'none' : 'contents' }}>
                {typeEntity === 'user' && entity && (
                    <UserForm initialData={entity as User} onSuccess={handleSuccess} onLoading={setIsLoading} />
                )}

                {isProductType && (
                    <ProductForm
                        initialData={entity as ProductInitialData | null | undefined}
                        onSuccess={handleSuccess}
                        onLoading={setIsLoading}
                        parentUuid={parentUuid}
                        typeEntity={typeEntity}
                        availableOptions={availableOptions}
                    />
                )}

                {typeEntity === 'ong' && (
                    <NGOForm initialData={(entity as NGO) || undefined} onSuccess={handleSuccess} onLoading={setIsLoading} />
                )}

                {typeEntity === 'supplier' && (
                    <SupplierForm initialData={(entity as Supplier) || undefined} onSuccess={handleSuccess} onLoading={setIsLoading} />
                )}
            </div>
        </Modal>
    )
}

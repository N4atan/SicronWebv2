import { useState } from "react";
import Button from "../../../components/Button/Button";
import Card from "../../../components/Card/Card";
import Loading from "../../../components/Loading/Loading";
import SupplierForm from "../../../components/Forms/Entity/SupplierForm";
import { ENTITY_FORM_ID } from "../../../components/Forms/Entity/formId";
import type { Supplier } from "../../../interfaces";

interface SettingsTabProps {
    supplier: Supplier;
    onSuccess: () => void;
}

export default function SettingsTab({ supplier, onSuccess }: SettingsTabProps) {
    const [isSaving, setIsSaving] = useState(false);

    return (
        <div style={{ padding: '20px' }}>
            <Card titleSection="Minha empresa" subtitleSection="Edite as informações da sua empresa.">
                {isSaving && <Loading text="Salvando..." />}
                <div style={{ display: isSaving ? 'none' : 'block' }}>
                    <SupplierForm initialData={supplier} onSuccess={onSuccess} onLoading={setIsSaving} />

                    <Button
                        variant='primary'
                        text='Salvar alterações'
                        type='submit'
                        form={ENTITY_FORM_ID}
                        style={{ width: '100%', marginTop: '20px' }}
                    />
                </div>
            </Card>
        </div>
    );
}

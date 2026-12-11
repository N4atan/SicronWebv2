import { useState } from "react";
import Button from "../../../components/Button/Button";
import Card from "../../../components/Card/Card";
import Loading from "../../../components/Loading/Loading";
import NGOForm from "../../../components/Forms/Entity/NGOForm";
import { ENTITY_FORM_ID } from "../../../components/Forms/Entity/formId";
import type { NGO } from "../../../interfaces";

interface SettingsTabProps {
    ngo: NGO;
    onSuccess: () => void;
}

export default function SettingsTab({ ngo, onSuccess }: SettingsTabProps) {
    const [isSaving, setIsSaving] = useState(false);

    return (
        <div style={{ padding: '20px' }}>
            <Card titleSection="Minha ONG" subtitleSection="Edite as informações da sua ONG.">
                {isSaving && <Loading text="Salvando..." />}
                <div style={{ display: isSaving ? 'none' : 'block' }}>
                    <NGOForm initialData={ngo} onSuccess={onSuccess} onLoading={setIsSaving} />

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

import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileLines } from "@fortawesome/free-regular-svg-icons";
import Card from "../components/Card/Card";
import Footer from "../components/Footer/Footer";
import Button from "../components/Button/Button";
import Loading from "../components/Loading/Loading";
import NGOForm from "../components/Forms/Entity/NGOForm";
import SupplierForm from "../components/Forms/Entity/SupplierForm";
import { ENTITY_FORM_ID } from "../components/Forms/Entity/formId";
import { useAuth } from "../contexts/AuthContext";
import { UserRole } from "../interfaces";

type Props = { type: 'supplier' | 'ngo' };

/** Solicitação de cadastro de ONG ou fornecedor (fica pendente até o admin aprovar). */
export default function PageSolicitarCadastro({ type }: Props) {
    const navigate = useNavigate();
    const { user, refreshUser } = useAuth();
    const [isLoading, setIsLoading] = useState(false);

    const isSupplier = type === 'supplier';
    const entityLabel = isSupplier ? 'empresa' : 'ONG';
    const dashboardPath = isSupplier ? '/dashboard/supplier' : '/dashboard/ong';

    // Quem já gerencia uma entidade desse tipo vai direto para o painel.
    const alreadyManages = isSupplier
        ? user?.role === UserRole.SUPPLIER_MANAGER
        : user?.role === UserRole.NGO_MANAGER;
    if (alreadyManages) return <Navigate to={dashboardPath} replace />;

    // Cada conta gerencia uma única entidade: o backend troca o papel do usuário ao cadastrar.
    const managesOther = isSupplier
        ? user?.role === UserRole.NGO_MANAGER
        : user?.role === UserRole.SUPPLIER_MANAGER;

    const handleSuccess = async () => {
        // O backend promove o usuário a gestor; recarrega a sessão para o menu refletir isso.
        await refreshUser();
        alert(`Cadastro enviado! Agora é só aguardar a aprovação da equipe SICRON.`);
        navigate(dashboardPath);
    }

    return (
        <>
            <Card style={{ maxWidth: '700px', margin: '2rem auto 5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'center', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#eee', borderRadius: '5px', padding: '1rem' }}>
                        <FontAwesomeIcon icon={faFileLines} size="xl" />
                    </div>

                    <h1>Cadastro de Parceiros - <strong style={{ color: '#2bb673' }}>{isSupplier ? 'Fornecedor' : 'ONG'}</strong></h1>

                    <p>
                        {isSupplier
                            ? 'Cadastre seu negócio para se tornar um fornecedor parceiro do SICRON.'
                            : 'Informe os dados da sua ONG para começar a receber doações.'}
                    </p>
                </div>

                <div style={{ width: '100%', backgroundColor: 'rgba(43, 182, 115, 0.12)', borderRadius: '5px', borderLeft: '4px solid #2bb673', padding: '1rem', margin: '1.5rem 0' }}>
                    <p style={{ fontSize: '1rem', color: '#1f8a55', fontWeight: 'bold' }}>Orientações importantes</p>
                    <p style={{ fontSize: '0.85rem' }}>
                        Após o envio, nossa equipe vai revisar as informações e validar o cadastro da sua {entityLabel}.
                        Este processo pode levar até 5 dias úteis.
                    </p>
                    {managesOther && (
                        <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: '#b45309' }}>
                            Atenção: sua conta já gerencia {isSupplier ? 'uma ONG' : 'uma empresa'}. Cada conta pode gerenciar
                            apenas um cadastro, então use outra conta para cadastrar {isSupplier ? 'a empresa' : 'a ONG'}.
                        </p>
                    )}
                </div>

                {isLoading && <Loading text="Enviando solicitação..." />}

                <div style={{ display: isLoading ? 'none' : 'block' }}>
                    {isSupplier
                        ? <SupplierForm onLoading={setIsLoading} onSuccess={handleSuccess} />
                        : <NGOForm onLoading={setIsLoading} onSuccess={handleSuccess} />}

                    <Button
                        variant="primary"
                        type="submit"
                        form={ENTITY_FORM_ID}
                        text="Enviar solicitação"
                        style={{ width: '100%', marginTop: '1rem' }}
                        disabled={managesOther}
                    />
                </div>
            </Card>

            <Footer />
        </>
    )
}

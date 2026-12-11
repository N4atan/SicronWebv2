import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBoxOpen } from "@fortawesome/free-solid-svg-icons";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import type { Supplier } from "../../../interfaces";
import { isApproved, statusLabel } from "../../../utils/status";

interface HomeTabProps {
    supplier: Supplier;
    onAddClick: () => void;
}

export default function HomeTab({ supplier, onAddClick }: HomeTabProps) {
    const offersCount = supplier.products?.length || 0;

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '40px' }}>
                <h1 style={{ fontSize: '28px', color: '#333' }}>Painel do Fornecedor - {supplier.tradeName || supplier.companyName}</h1>
                <p style={{ color: '#666' }}>Gerencie suas ofertas e acompanhe as campanhas das ONGs.</p>
                <div style={{ marginTop: '10px', fontSize: '14px', color: '#888' }}>
                    <span style={{ marginRight: '20px' }}>Status: <strong>{statusLabel(supplier.status)}</strong></span>
                    <span>CNPJ: {supplier.cnpj}</span>
                </div>
                {!isApproved(supplier.status) && (
                    <p style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: '#fff8e1', borderLeft: '4px solid #f2c94c', borderRadius: 4, color: '#7a5c00' }}>
                        Sua empresa ainda não foi aprovada pela equipe SICRON.
                    </p>
                )}
            </div>

            <div className="dashboard-grid">
                <Card titleSection="Ofertas ativas">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <FontAwesomeIcon icon={faBoxOpen} size="2x" color="#2bb673" />
                        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{offersCount} {offersCount === 1 ? 'oferta' : 'ofertas'}</div>
                    </div>
                </Card>
                <Card titleSection="Acesso rápido">
                    <Button text="+ Nova oferta" onClick={onAddClick} variant="primary" style={{ width: '100%' }} />
                </Card>
            </div>
        </div>
    );
}

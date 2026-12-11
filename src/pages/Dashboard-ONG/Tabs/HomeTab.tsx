import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHandHoldingHeart, faWallet } from "@fortawesome/free-solid-svg-icons";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import type { NGO } from "../../../interfaces";
import { formatCurrency } from "../../../utils/format";
import { isApproved, statusLabel } from "../../../utils/status";

interface HomeTabProps {
    ngo: NGO;
    onAddClick: () => void;
}

export default function HomeTab({ ngo, onAddClick }: HomeTabProps) {
    const openNeeds = (ngo.products || []).filter((need) => need.active !== false && need.collected_quantity < need.quantity);

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '40px' }}>
                <h1 style={{ fontSize: '28px', color: '#333' }}>Painel da ONG - {ngo.trade_name || ngo.name}</h1>
                <p style={{ color: '#666' }}>Gerencie as necessidades de doação da sua organização.</p>
                <div style={{ marginTop: '10px', fontSize: '14px', color: '#888' }}>
                    <span style={{ marginRight: '20px' }}>Status: <strong>{statusLabel(ngo.status)}</strong></span>
                    <span>CNPJ: {ngo.cnpj}</span>
                </div>
                {!isApproved(ngo.status) && (
                    <p style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: '#fff8e1', borderLeft: '4px solid #f2c94c', borderRadius: 4, color: '#7a5c00' }}>
                        Sua ONG ainda não foi aprovada. Ela só aparece para os doadores depois da aprovação da equipe SICRON.
                    </p>
                )}
            </div>

            <div className="dashboard-grid">
                <Card titleSection="Saldo atual">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <FontAwesomeIcon icon={faWallet} size="2x" color="#2bb673" />
                        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{formatCurrency(ngo.wallet)}</div>
                    </div>
                </Card>

                <Card titleSection="Necessidades abertas">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <FontAwesomeIcon icon={faHandHoldingHeart} size="2x" color="#2bb673" />
                        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{openNeeds.length} {openNeeds.length === 1 ? 'item' : 'itens'}</div>
                    </div>
                </Card>

                <Card titleSection="Acesso rápido">
                    <Button text="+ Adicionar necessidade" onClick={onAddClick} variant="primary" style={{ width: '100%' }} />
                </Card>
            </div>
        </div>
    );
}

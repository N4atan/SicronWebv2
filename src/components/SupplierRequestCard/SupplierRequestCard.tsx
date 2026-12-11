import '../OngRequestCard/OngRequestCard.css'; // Reaproveita os estilos do card de ONG
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faEnvelope, faLocationDot, faPhone, faXmark, faBuilding } from '@fortawesome/free-solid-svg-icons';
import type { Supplier } from '../../interfaces';
import { normalizeStatus, statusLabel } from '../../utils/status';

type Props = {
    supplierData: Supplier;
    onClickButton?: (uuid: string, status: 'approved' | 'rejected') => void;
}

const BADGE_CLASS = {
    approved: 'badge-aprovada',
    rejected: 'badge-rejeitada',
    pending: 'badge-pendente',
} as const;

/** Card de fornecedor para o painel admin (aprovar/rejeitar). */
export default function SupplierRequestCard({ supplierData, onClickButton }: Props) {
    const status = normalizeStatus(supplierData.status);
    const location = [supplierData.city, supplierData.state].filter(Boolean).join(' - ');

    return (
        <div className='card-ongRequest'>
            <h3>{supplierData.tradeName || supplierData.companyName}</h3>
            <p style={{ fontStyle: 'italic' }}>{supplierData.companyName}</p>

            <div className={`badge ${BADGE_CLASS[status]}`}>
                <span>{statusLabel(status)}</span>
            </div>

            <div className='container-infos'>
                <div className='row-info'>
                    <FontAwesomeIcon icon={faBuilding} />
                    <span>CNPJ: {supplierData.cnpj}</span>
                </div>
                <div className='row-info'>
                    <FontAwesomeIcon icon={faLocationDot} />
                    <span>{location || 'Local não informado'}</span>
                </div>
                <div className='row-info'>
                    <FontAwesomeIcon icon={faPhone} />
                    <span>{supplierData.phone || 'Sem telefone'}</span>
                </div>
                <div className='row-info'>
                    <FontAwesomeIcon icon={faEnvelope} />
                    <span>{supplierData.contactEmail || 'Sem e-mail'}</span>
                </div>
            </div>

            {supplierData.uuid && (
                <div className='container-actions'>
                    <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <button
                            className='btn-reject'
                            onClick={() => onClickButton?.(supplierData.uuid!, 'rejected')}
                            disabled={status === 'rejected'}
                        >
                            <FontAwesomeIcon icon={faXmark} />
                            Rejeitar
                        </button>

                        <button
                            className='btn-approve'
                            onClick={() => onClickButton?.(supplierData.uuid!, 'approved')}
                            disabled={status === 'approved'}
                        >
                            <FontAwesomeIcon icon={faCheck} />
                            Aprovar
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

import './OngRequestCard.css';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faEnvelope, faLocationDot, faPhone, faXmark, faBuilding, faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import type { NGO } from '../../interfaces';
import { normalizeStatus, statusLabel } from '../../utils/status';

type Props = {
    ongRequest: NGO;
    onClickButton?: (uuid: string, status: 'approved' | 'rejected') => void;
    variant?: 'admin' | 'public';
}

const BADGE_CLASS = {
    approved: 'badge-aprovada',
    rejected: 'badge-rejeitada',
    pending: 'badge-pendente',
} as const;

/** Card de ONG: versão pública (link para o perfil) ou de admin (aprovar/rejeitar). */
export default function OngRequestCard({ ongRequest, onClickButton, variant = 'public' }: Props) {
    const navigate = useNavigate();
    const status = normalizeStatus(ongRequest.status);

    return (
        <div className='card-ongRequest'>
            <h3>{ongRequest.trade_name || ongRequest.name}</h3>
            <p style={{ fontStyle: 'italic' }}>{ongRequest.area}</p>

            {variant === 'admin' && (
                <div className={`badge ${BADGE_CLASS[status]}`}>
                    <span>{statusLabel(status)}</span>
                </div>
            )}

            <div className='container-objective'>
                <p>Descrição</p>
                <p>{ongRequest.description}</p>
            </div>

            <div className='container-infos'>
                <div className='row-info'>
                    <FontAwesomeIcon icon={faBuilding} />
                    <span>CNPJ: {ongRequest.cnpj}</span>
                </div>
                <div className='row-info'>
                    <FontAwesomeIcon icon={faLocationDot} />
                    <span>{ongRequest.local || 'Local não informado'}</span>
                </div>
                <div className='row-info'>
                    <FontAwesomeIcon icon={faPhone} />
                    <span>{ongRequest.phone_number || 'Sem telefone'}</span>
                </div>
                <div className='row-info'>
                    <FontAwesomeIcon icon={faEnvelope} />
                    <span>{ongRequest.contact_email || 'Sem e-mail'}</span>
                </div>
            </div>

            <div className='container-actions'>
                {variant === 'public' && (
                    <button
                        className='btn-documents'
                        style={{ width: '100%', justifyContent: 'center' }}
                        onClick={() => navigate(`/perfil/ong?uuid=${ongRequest.uuid}`, { state: { ong: ongRequest } })}
                    >
                        <FontAwesomeIcon icon={faMagnifyingGlass} />
                        Ver Detalhes
                    </button>
                )}

                {variant === 'admin' && ongRequest.uuid && (
                    <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <button
                            className='btn-reject'
                            onClick={() => onClickButton?.(ongRequest.uuid!, 'rejected')}
                            disabled={status === 'rejected'}
                        >
                            <FontAwesomeIcon icon={faXmark} />
                            Rejeitar
                        </button>

                        <button
                            className='btn-approve'
                            onClick={() => onClickButton?.(ongRequest.uuid!, 'approved')}
                            disabled={status === 'approved'}
                        >
                            <FontAwesomeIcon icon={faCheck} />
                            Aprovar
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

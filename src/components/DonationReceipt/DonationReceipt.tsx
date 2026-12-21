import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheckCircle, faBuilding, faUser, faCalendar, faHashtag, faFileLines } from "@fortawesome/free-solid-svg-icons";
import { formatCurrency } from "../../utils/format";
import "./DonationReceipt.css";

type Item = {
    name: string;
    qtd: number;
};

type Props = {
    id: string;
    date: string;
    ongName: string;
    donorName?: string;
    items?: Item[];
    total: number | string;
    /** Link do comprovante enviado. Sem link, o comprovante aparece como pendente. */
    fileUrl?: string;
};

function isValidUrl(value?: string) {
    return !!value && /^https?:\/\//.test(value);
}

/** Comprovante de uma doação registrada. */
export default function DonationReceipt({ id, date, ongName, donorName, items = [], total, fileUrl }: Props) {
    const hasReceiptFile = isValidUrl(fileUrl);

    return (
        <div className="receipt-container">
            <div className="receipt-header">
                <div className="receipt-header-top">
                    <FontAwesomeIcon icon={faCheckCircle} size="lg" />
                    <h2 className="receipt-title">Comprovante de Doação</h2>
                </div>
                <p className="receipt-subtitle">Obrigado por fazer a diferença!</p>
            </div>

            <div className="receipt-body">
                <div className="receipt-info-grid">
                    <div className="info-item">
                        <div className="info-label-row">
                            <FontAwesomeIcon icon={faBuilding} />
                            <span>ONG beneficiada</span>
                        </div>
                        <div className="info-value">{ongName}</div>
                    </div>

                    <div className="info-item">
                        <div className="info-label-row">
                            <FontAwesomeIcon icon={faUser} />
                            <span>Doador</span>
                        </div>
                        <div className="info-value">{donorName || "Anônimo"}</div>
                    </div>

                    <div className="info-item">
                        <div className="info-label-row">
                            <FontAwesomeIcon icon={faCalendar} />
                            <span>Data</span>
                        </div>
                        <div className="info-value">{date}</div>
                    </div>

                    <div className="info-item">
                        <div className="info-label-row">
                            <FontAwesomeIcon icon={faHashtag} />
                            <span>ID da doação</span>
                        </div>
                        <div className="info-value" style={{ wordBreak: 'break-all' }}>{id}</div>
                    </div>
                </div>

                {items.length > 0 && (
                    <div className="receipt-items-section">
                        <h3 className="items-section-title">Itens doados</h3>
                        <div className="items-list">
                            {items.map((item) => (
                                <div key={item.name} className="item-row">
                                    <div className="item-details">
                                        <span className="item-name">{item.name}</span>
                                        <span className="item-quantity">Quantidade: {item.qtd}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="total-box">
                    <span className="total-label">Total doado</span>
                    <span className="total-value">{formatCurrency(total)}</span>
                </div>

                <div className="receipt-footer-text">
                    <FontAwesomeIcon icon={faFileLines} style={{ marginRight: 6 }} />
                    {hasReceiptFile
                        ? <a href={fileUrl} target="_blank" rel="noopener noreferrer">Ver arquivo do comprovante</a>
                        : 'Arquivo do comprovante pendente.'}
                </div>
            </div>
        </div>
    );
}

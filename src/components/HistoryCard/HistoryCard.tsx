import Card from "../Card/Card";
import { LabelIcon } from '../Label/Label-Icon/LabelIcon';
import './HistoryCard.css'

export type HistoryItem = {
    key: string;
    text: string;
    subtext: string;
    active?: boolean;
    onClick?: () => void;
};

type Props = {
    title?: string;
    subtitle?: string;
    items: HistoryItem[];
    emptyText?: string;
}

/** Lista simples de atividades. Itens com onClick viram botões selecionáveis. */
export default function HistoryCard({ title = "Atividade recente", subtitle, items, emptyText = "Nenhuma atividade recente." }: Props) {
    return (
        <Card titleSection={title} subtitleSection={subtitle} style={{ width: '100%' }}>
            {items.length ? (
                <ul className="list-history-activities">
                    {items.map((item) => {
                        const label = (
                            <LabelIcon
                                variant="div-downsubtext"
                                icon={undefined}
                                text={item.text}
                                subtext={item.subtext}
                            />
                        );

                        return (
                            <li key={item.key} className={item.active ? 'active' : undefined}>
                                {item.onClick ? (
                                    <button type="button" className="history-item-button" onClick={item.onClick} aria-pressed={item.active}>
                                        {label}
                                    </button>
                                ) : label}
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p style={{ color: '#666' }}>{emptyText}</p>
            )}
        </Card>
    )
}

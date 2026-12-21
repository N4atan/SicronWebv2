import type { ReactNode } from "react";
import { faPencil, faTrash, faEllipsisVertical } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Dropdown from "../../Dropdown/Dropdown";
import { HEADER_MAP } from "../../../utils/tableTranslations";
import { translateRole } from "../../../utils/roleTranslator";
import { statusLabel } from "../../../utils/status";

export type TableColumn<T> = {
    header: string;
    render: (row: T) => ReactNode;
};

type Props<T> = {
    listData: T[];
    /** Colunas explícitas. Sem elas, a tabela mostra os campos do próprio objeto. */
    columns?: TableColumn<T>[];
    /** Nome no rodapé ("Total de N {itemLabel}"). */
    itemLabel?: string;
    onEdit?: (row: T) => void;
    onDelete?: (row: T) => void;
}

// Campos internos ou sensíveis que nunca aparecem na tabela automática.
const HIDDEN_KEYS = ['uuid', 'id', 'password', 'previousPassword', 'previous_password', 'manager_uuid', 'description', 'employees'];

/** Formata um valor qualquer da API para exibição em célula. */
function formatCell(key: string, value: unknown): ReactNode {
    if (value === null || value === undefined || value === '') return '-';
    if (key === 'role') return translateRole(String(value));
    if (key === 'status') return statusLabel(String(value));
    if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
    if (Array.isArray(value)) return value.length;
    if (typeof value === 'object') {
        const obj = value as Record<string, unknown>;
        return String(obj.name ?? obj.username ?? obj.tradeName ?? obj.trade_name ?? obj.companyName ?? '-');
    }
    return String(value);
}

function autoColumns<T>(data: T[]): TableColumn<T>[] {
    if (data.length === 0) return [];
    const keys = Object.keys(data[0] as object).filter((key) => !HIDDEN_KEYS.includes(key));
    return keys.map((key) => ({
        header: HEADER_MAP[key] || key.replace(/_/g, ' '),
        render: (row: T) => formatCell(key, (row as Record<string, unknown>)[key]),
    }));
}

export default function DynamicTable<T>({ listData, columns, itemLabel = 'registros', onEdit, onDelete }: Props<T>) {
    const data = Array.isArray(listData) ? listData : [];
    const cols = columns || autoColumns(data);
    const hasActions = !!(onEdit || onDelete);

    if (data.length === 0) {
        return <p style={{ padding: '1rem 0', color: '#666' }}>Nenhum registro encontrado.</p>;
    }

    const actions = (row: T) => [
        ...(onEdit ? [{ label: 'Editar', icon: <FontAwesomeIcon icon={faPencil} />, onClick: () => onEdit(row) }] : []),
        ...(onDelete ? [{ label: 'Excluir', icon: <FontAwesomeIcon icon={faTrash} />, onClick: () => onDelete(row), color: '#d32f2f' }] : []),
    ];

    return (
        <div style={{ width: '100%', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', minWidth: '600px' }}>
                <thead>
                    <tr style={{ borderBottom: '1px solid #eee', textAlign: 'left' }}>
                        {cols.map((col) => (
                            <th key={col.header} style={{ padding: '10px', whiteSpace: 'nowrap' }}>{col.header}</th>
                        ))}
                        {hasActions && <th style={{ width: '48px' }}><span className="sr-only">Ações</span></th>}
                    </tr>
                </thead>

                <tbody>
                    {data.map((row, rowIdx) => (
                        <tr key={rowIdx} style={{ borderBottom: '1px solid #eee' }}>
                            {cols.map((col) => (
                                <td key={col.header} style={{ padding: '10px', maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {col.render(row)}
                                </td>
                            ))}

                            {hasActions && (
                                <td style={{ textAlign: 'center' }}>
                                    <Dropdown
                                        trigger={
                                            <span style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', borderRadius: '50%' }}>
                                                <FontAwesomeIcon icon={faEllipsisVertical} color="#666" />
                                            </span>
                                        }
                                        items={actions(row)}
                                    />
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>

                <tfoot>
                    <tr>
                        <td style={{ padding: '10px 10px 0', textAlign: 'right', fontStyle: 'italic' }} colSpan={cols.length + (hasActions ? 1 : 0)}>
                            Total de {data.length} {itemLabel}
                        </td>
                    </tr>
                </tfoot>
            </table>
        </div>
    )
}

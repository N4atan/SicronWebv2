import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import DynamicTable, { type TableColumn } from "../../../components/Table/DynamicTable/DynamicTable";
import type { NGO, NGOProduct } from "../../../interfaces";
import { formatCurrency } from "../../../utils/format";

interface NeedsTabProps {
    ngo: NGO;
    onAddClick: () => void;
    onDelete: (need: NGOProduct) => void;
    onEdit: (need: NGOProduct) => void;
}

const COLUMNS: TableColumn<NGOProduct>[] = [
    { header: 'Produto', render: (need) => need.product?.name || '-' },
    { header: 'Preço unit.', render: (need) => need.supplierProduct ? formatCurrency(need.supplierProduct.price) : '-' },
    { header: 'Meta', render: (need) => need.quantity },
    { header: 'Arrecadado', render: (need) => need.collected_quantity || 0 },
    {
        header: 'Situação',
        render: (need) => need.collected_quantity >= need.quantity ? 'Meta atingida' : need.active === false ? 'Encerrada' : 'Aberta',
    },
    { header: 'Observações', render: (need) => need.notes || '-' },
];

export default function NeedsTab({ ngo, onAddClick, onDelete, onEdit }: NeedsTabProps) {
    return (
        <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                <Button text="+ Adicionar necessidade" onClick={onAddClick} variant="primary" />
            </div>

            <Card titleSection="Necessidades de doação" subtitleSection="Os itens abertos ficam visíveis para os doadores.">
                <DynamicTable
                    listData={ngo.products || []}
                    columns={COLUMNS}
                    itemLabel="necessidades"
                    onDelete={onDelete}
                    onEdit={onEdit}
                />
            </Card>
        </div>
    );
}

import Button from "../../../components/Button/Button";
import Card from "../../../components/Card/Card";
import DynamicTable, { type TableColumn } from "../../../components/Table/DynamicTable/DynamicTable";
import type { Supplier, SupplierProduct } from "../../../interfaces";
import { formatCurrency } from "../../../utils/format";

interface OffersTabProps {
    supplier: Supplier;
    onDelete: (offer: SupplierProduct) => void;
    onEdit: (offer: SupplierProduct) => void;
    onAddClick: () => void;
}

const COLUMNS: TableColumn<SupplierProduct>[] = [
    { header: 'Produto', render: (offer) => offer.product?.name || '-' },
    { header: 'Categoria', render: (offer) => offer.product?.category || '-' },
    { header: 'Preço unit.', render: (offer) => formatCurrency(offer.price) },
    { header: 'Qtd. disponível', render: (offer) => offer.availableQuantity },
    { header: 'Entrega (dias)', render: (offer) => offer.avgDeliveryTimeDays },
];

export default function OffersTab({ supplier, onDelete, onEdit, onAddClick }: OffersTabProps) {
    return (
        <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                <Button text="+ Nova oferta" onClick={onAddClick} variant="primary" />
            </div>

            <Card titleSection="Meus produtos à venda" subtitleSection="Estes produtos ficam visíveis para as ONGs.">
                <DynamicTable
                    listData={supplier.products || []}
                    columns={COLUMNS}
                    itemLabel="ofertas"
                    onDelete={onDelete}
                    onEdit={onEdit}
                />
            </Card>
        </div>
    );
}

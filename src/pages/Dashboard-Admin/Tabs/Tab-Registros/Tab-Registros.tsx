import { useState } from "react";
import Card from "../../../../components/Card/Card";
import Loading from "../../../../components/Loading/Loading";
import DynamicTable, { type TableColumn } from "../../../../components/Table/DynamicTable/DynamicTable";
import EntityModal from "../../../../components/Forms/Entity/EntityModal";
import type { EntityType } from "../../Dashboard-Admin";
import { deleteUser, errorUserService } from "../../../../services/user.service";
import { deleteOng, errorOngService } from "../../../../services/ong.service";
import { deleteSupplier, errorSupplierService } from "../../../../services/supplier.service";
import { deleteProduct, errorProductService } from "../../../../services/product.service";
import type { User, NGO, Supplier, Product } from "../../../../interfaces";
import { translateRole } from "../../../../utils/roleTranslator";
import { statusLabel } from "../../../../utils/status";

type Props = {
    /** Quais tabelas mostrar. Padrão: todas. */
    sections?: EntityType[];
    onRefreshData: (entity: EntityType) => Promise<void>;
    isLoading: boolean;
    dataUsers: User[];
    dataOngs: NGO[];
    dataSuppliers: Supplier[];
    dataProducts: Product[];
}

type Editing =
    | { type: 'user'; entity: User }
    | { type: 'ong'; entity: NGO }
    | { type: 'supplier'; entity: Supplier }
    | { type: 'product'; entity: Product };

const ENTITY_LABEL: Record<EntityType, string> = {
    user: 'Usuário',
    ong: 'ONG',
    supplier: 'Fornecedor',
    product: 'Produto',
};

const USER_COLUMNS: TableColumn<User>[] = [
    { header: 'Usuário', render: (u) => u.username },
    { header: 'E-mail', render: (u) => u.email || '-' },
    { header: 'Perfil', render: (u) => translateRole(u.role) },
];

const ONG_COLUMNS: TableColumn<NGO>[] = [
    { header: 'Nome fantasia', render: (o) => o.trade_name },
    { header: 'Razão social', render: (o) => o.name },
    { header: 'CNPJ', render: (o) => o.cnpj },
    { header: 'Área', render: (o) => o.area },
    { header: 'Local', render: (o) => o.local },
    { header: 'Status', render: (o) => statusLabel(o.status) },
];

const SUPPLIER_COLUMNS: TableColumn<Supplier>[] = [
    { header: 'Nome fantasia', render: (s) => s.tradeName },
    { header: 'Razão social', render: (s) => s.companyName },
    { header: 'CNPJ', render: (s) => s.cnpj },
    { header: 'E-mail', render: (s) => s.contactEmail },
    { header: 'Cidade', render: (s) => [s.city, s.state].filter(Boolean).join(' - ') || '-' },
    { header: 'Status', render: (s) => statusLabel(s.status) },
];

const PRODUCT_COLUMNS: TableColumn<Product>[] = [
    { header: 'Nome', render: (p) => p.name },
    { header: 'Categoria', render: (p) => p.category || '-' },
    { header: 'Ofertas', render: (p) => p.supplierProducts?.length || 0 },
];

/** Tabelas de gestão de cadastros do admin, com edição e exclusão. */
export default function TabRegistro({ sections = ['user', 'ong', 'supplier', 'product'], onRefreshData, isLoading, dataUsers, dataOngs, dataSuppliers, dataProducts }: Props) {
    const [editing, setEditing] = useState<Editing | null>(null);

    const handleDelete = async (type: EntityType, identifier: string | number | undefined) => {
        if (!identifier) return alert("Registro sem identificador para exclusão.");
        if (!window.confirm(`Tem certeza que deseja excluir este registro (${ENTITY_LABEL[type]})?`)) return;

        let success = false;
        let errorMessage = "";
        const id = String(identifier);

        switch (type) {
            case 'user': success = await deleteUser(id); errorMessage = errorUserService; break;
            case 'ong': success = await deleteOng(id); errorMessage = errorOngService; break;
            case 'supplier': success = await deleteSupplier(id); errorMessage = errorSupplierService; break;
            case 'product': success = await deleteProduct(id); errorMessage = errorProductService; break;
        }

        if (!success) {
            alert(
                "Não foi possível excluir este registro.\n\n" +
                "Motivo provável: ele possui vínculos ativos (ONGs, produtos, fornecedores, doações) que impedem a exclusão.\n\n" +
                "Detalhes: " + (errorMessage || "erro desconhecido.")
            );
            return;
        }

        onRefreshData(type);
    };

    const renderSection = <T,>(title: string, subtitle: string, data: T[], columns: TableColumn<T>[], itemLabel: string, onEdit: (row: T) => void, onDelete: (row: T) => void) => (
        <Card titleSection={title} subtitleSection={subtitle} style={{ margin: '30px auto' }}>
            {isLoading
                ? <Loading />
                : <DynamicTable listData={data} columns={columns} itemLabel={itemLabel} onEdit={onEdit} onDelete={onDelete} />}
        </Card>
    );

    return (
        <div style={{ padding: '0 20px' }}>
            {editing && (
                <EntityModal
                    title={`Editar ${ENTITY_LABEL[editing.type]}`}
                    typeEntity={editing.type}
                    entity={editing.entity}
                    onClose={() => setEditing(null)}
                    onRefresh={() => onRefreshData(editing.type)}
                />
            )}

            {sections.includes('user') && renderSection(
                "Usuários", "Todos os usuários cadastrados no sistema.",
                dataUsers, USER_COLUMNS, "usuários",
                (entity) => setEditing({ type: 'user', entity }),
                (entity) => handleDelete('user', entity.uuid || entity.id),
            )}

            {sections.includes('ong') && renderSection(
                "ONGs", "Todas as ONGs cadastradas no sistema.",
                dataOngs, ONG_COLUMNS, "ONGs",
                (entity) => setEditing({ type: 'ong', entity }),
                (entity) => handleDelete('ong', entity.uuid),
            )}

            {sections.includes('supplier') && renderSection(
                "Fornecedores", "Todos os fornecedores cadastrados.",
                dataSuppliers, SUPPLIER_COLUMNS, "fornecedores",
                (entity) => setEditing({ type: 'supplier', entity }),
                (entity) => handleDelete('supplier', entity.uuid),
            )}

            {sections.includes('product') && renderSection(
                "Produtos", "Catálogo global de produtos da plataforma.",
                dataProducts, PRODUCT_COLUMNS, "produtos",
                (entity) => setEditing({ type: 'product', entity }),
                (entity) => handleDelete('product', entity.uuid),
            )}
        </div>
    )
}

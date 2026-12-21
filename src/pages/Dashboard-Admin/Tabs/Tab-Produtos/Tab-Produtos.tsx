import { useMemo, useState } from "react";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import Card from "../../../../components/Card/Card";
import Button from "../../../../components/Button/Button";
import Input from "../../../../components/Inputs/Input/Input";
import Loading from "../../../../components/Loading/Loading";
import DynamicTable, { type TableColumn } from "../../../../components/Table/DynamicTable/DynamicTable";
import EntityModal from "../../../../components/Forms/Entity/EntityModal";
import { deleteProduct, errorProductService } from "../../../../services/product.service";
import type { Product } from "../../../../interfaces";
import { normalizeText } from "../../../../utils/format";

type Props = {
    products: Product[];
    isLoading: boolean;
    onRefreshData: (entity: 'product') => Promise<void>;
};

const COLUMNS: TableColumn<Product>[] = [
    { header: 'Nome', render: (p) => <strong>{p.name}</strong> },
    { header: 'Categoria', render: (p) => p.category || '-' },
    { header: 'Descrição', render: (p) => p.description || '-' },
    { header: 'Ofertas', render: (p) => p.supplierProducts?.length || 0 },
];

/** Catálogo global de produtos (só o admin cria; fornecedores e ONGs usam). */
export default function TabProdutos({ products, isLoading, onRefreshData }: Props) {
    const [filterName, setFilterName] = useState("");
    // undefined = modal fechado; null = criar; Product = editar
    const [modalProduct, setModalProduct] = useState<Product | null | undefined>(undefined);

    const filtered = useMemo(() => {
        const search = normalizeText(filterName.trim());
        return products.filter((product) => normalizeText(product.name).includes(search));
    }, [products, filterName]);

    const handleDelete = async (product: Product) => {
        if (!confirm(`Tem certeza que deseja apagar o produto "${product.name}"?`)) return;
        const success = await deleteProduct(product.uuid);
        if (!success) return alert(errorProductService || "Erro ao deletar produto.");
        onRefreshData('product');
    };

    return (
        <div style={{ padding: '20px' }}>
            <Card titleSection="Gestão de produtos globais">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
                    <Input
                        label="Buscar produto"
                        placeholder="Nome..."
                        value={filterName}
                        onChange={(e) => setFilterName(e.target.value)}
                        icon={faMagnifyingGlass}
                    />
                    <Button variant="primary" text="+ Novo produto" onClick={() => setModalProduct(null)} />
                </div>

                {isLoading
                    ? <Loading />
                    : <DynamicTable listData={filtered} columns={COLUMNS} itemLabel="produtos" onEdit={setModalProduct} onDelete={handleDelete} />}
            </Card>

            {modalProduct !== undefined && (
                <EntityModal
                    title={modalProduct ? "Editar produto" : "Novo produto global"}
                    typeEntity="product"
                    entity={modalProduct}
                    onClose={() => setModalProduct(undefined)}
                    onRefresh={() => onRefreshData('product')}
                />
            )}
        </div>
    );
}

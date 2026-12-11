import { useMemo, useState } from "react";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import SupplierRequestCard from "../../../../components/SupplierRequestCard/SupplierRequestCard";
import Card from "../../../../components/Card/Card";
import Input from "../../../../components/Inputs/Input/Input";
import Loading from "../../../../components/Loading/Loading";
import { updateSupplier, errorSupplierService } from "../../../../services/supplier.service";
import type { ApprovalStatus, Supplier } from "../../../../interfaces";
import { normalizeStatus } from "../../../../utils/status";
import { normalizeText } from "../../../../utils/format";
import '../Tab-Ongs/Tab-Ongs.css';

type Props = {
    dataSuppliers: Supplier[];
    isLoading: boolean;
    onRefreshData: (entity: 'supplier') => Promise<void>;
}

const ALL = 'todos';

const STATUS_OPTIONS = [
    { label: 'Todos', value: ALL },
    { label: 'Pendente', value: 'pending' },
    { label: 'Aprovado', value: 'approved' },
    { label: 'Rejeitado', value: 'rejected' },
];

/** Aprovação de fornecedores (filtros feitos no próprio navegador). */
export default function TabFornecedores({ dataSuppliers, isLoading, onRefreshData }: Props) {
    const [filterStatus, setFilterStatus] = useState<string>(ALL);
    const [filterName, setFilterName] = useState('');

    const suppliers = useMemo(() => {
        const search = normalizeText(filterName.trim());
        return dataSuppliers.filter((supplier) =>
            (filterStatus === ALL || normalizeStatus(supplier.status) === filterStatus) &&
            (!search || normalizeText(supplier.companyName).includes(search) || normalizeText(supplier.tradeName).includes(search))
        );
    }, [dataSuppliers, filterStatus, filterName]);

    const handleChangeStatus = async (uuid: string, status: ApprovalStatus) => {
        const success = await updateSupplier(uuid, { status });
        if (!success) return alert(errorSupplierService || "Erro ao atualizar");

        alert(`Fornecedor ${status === 'approved' ? 'aprovado' : 'rejeitado'} com sucesso!`);
        onRefreshData('supplier');
    }

    return (
        <div style={{ padding: '20px' }}>
            <Card titleSection="Solicitações de fornecedores" subtitleSection="Aprove ou rejeite os cadastros de empresas.">
                <div className="container-filters">
                    <Input
                        variant="default"
                        label="Filtrar por empresa:"
                        icon={faMagnifyingGlass}
                        placeholder="Razão social ou nome fantasia..."
                        value={filterName}
                        onChange={(e) => setFilterName(e.target.value)}
                    />
                    <Input
                        variant="selection"
                        label="Status:"
                        options={STATUS_OPTIONS}
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    />
                </div>

                {isLoading ? <Loading /> : (
                    <div className="container-ongs">
                        {suppliers.length === 0 && (
                            <p style={{ padding: '20px', color: '#666' }}>Nenhum fornecedor encontrado.</p>
                        )}
                        {suppliers.map((supplier) => (
                            <SupplierRequestCard key={supplier.uuid} supplierData={supplier} onClickButton={handleChangeStatus} />
                        ))}
                    </div>
                )}
            </Card>
        </div>
    )
}

import { useMemo, useState } from "react";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import OngRequestCard from "../../../../components/OngRequestCard/OngRequestCard";
import Card from "../../../../components/Card/Card";
import Input from "../../../../components/Inputs/Input/Input";
import Loading from "../../../../components/Loading/Loading";
import { updateOng, errorOngService } from "../../../../services/ong.service";
import type { ApprovalStatus, NGO } from "../../../../interfaces";
import { AREAS_OPTIONS } from "../../../../utils/ngoSchemas";
import { normalizeStatus } from "../../../../utils/status";
import { normalizeText } from "../../../../utils/format";
import './Tab-Ongs.css';

type Props = {
    dataOngs: NGO[];
    isLoading: boolean;
    onRefreshData: (entity: 'ong') => Promise<void>;
}

const ALL = 'todas';

const STATUS_OPTIONS = [
    { label: 'Todas', value: ALL },
    { label: 'Pendente', value: 'pending' },
    { label: 'Aprovada', value: 'approved' },
    { label: 'Rejeitada', value: 'rejected' },
];

const AREA_OPTIONS = [{ label: 'Todas', value: ALL }, ...AREAS_OPTIONS.map((area) => ({ label: area, value: area }))];

/** Aprovação de ONGs (filtros feitos no próprio navegador). */
export default function TabOngs({ dataOngs, isLoading, onRefreshData }: Props) {
    const [filterStatus, setFilterStatus] = useState<string>(ALL);
    const [filterName, setFilterName] = useState('');
    const [filterArea, setFilterArea] = useState<string>(ALL);

    const ongs = useMemo(() => {
        const search = normalizeText(filterName.trim());
        return dataOngs.filter((ong) =>
            (filterStatus === ALL || normalizeStatus(ong.status) === filterStatus) &&
            (filterArea === ALL || ong.area === filterArea) &&
            (!search || normalizeText(ong.name).includes(search) || normalizeText(ong.trade_name).includes(search))
        );
    }, [dataOngs, filterStatus, filterName, filterArea]);

    const handleChangeStatus = async (uuid: string, status: ApprovalStatus) => {
        const success = await updateOng(uuid, { status });
        if (!success) return alert(errorOngService || "Erro ao atualizar");

        alert(`ONG ${status === 'approved' ? 'aprovada' : 'rejeitada'} com sucesso!`);
        onRefreshData('ong');
    }

    return (
        <div style={{ padding: '20px' }}>
            <Card titleSection="Solicitações de ONGs" subtitleSection="Aprove ou rejeite os cadastros de ONGs.">
                <div className="container-filters">
                    <Input
                        variant="default"
                        label="Filtrar por nome:"
                        icon={faMagnifyingGlass}
                        placeholder="Digite o nome..."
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
                    <Input
                        variant="selection"
                        label="Causa:"
                        options={AREA_OPTIONS}
                        value={filterArea}
                        onChange={(e) => setFilterArea(e.target.value)}
                    />
                </div>

                {isLoading ? <Loading /> : (
                    <div className="container-ongs">
                        {ongs.length === 0 && (
                            <p style={{ padding: '20px', color: '#666' }}>Nenhuma ONG encontrada com esses filtros.</p>
                        )}
                        {ongs.map((ong) => (
                            <OngRequestCard key={ong.uuid} ongRequest={ong} onClickButton={handleChangeStatus} variant="admin" />
                        ))}
                    </div>
                )}
            </Card>
        </div>
    )
}

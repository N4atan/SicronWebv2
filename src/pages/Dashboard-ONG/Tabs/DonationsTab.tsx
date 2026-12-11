import { useEffect, useState } from "react";
import Card from "../../../components/Card/Card";
import Loading from "../../../components/Loading/Loading";
import DynamicTable, { type TableColumn } from "../../../components/Table/DynamicTable/DynamicTable";
import { getDonations } from "../../../services/donation.service";
import type { DonationReceipt, NGO } from "../../../interfaces";
import { dataFormatter } from "../../../utils/dataFormatter";
import { formatCurrency } from "../../../utils/format";

const COLUMNS: TableColumn<DonationReceipt>[] = [
    { header: 'Data', render: (donation) => dataFormatter(donation.donationDate) },
    { header: 'Valor', render: (donation) => formatCurrency(donation.amount) },
    { header: 'Comprovante', render: (donation) => /^https?:\/\//.test(donation.fileUrl) ? <a href={donation.fileUrl} target="_blank" rel="noopener noreferrer">Abrir</a> : 'Pendente' },
    { header: 'ID', render: (donation) => donation.uuid },
];

/** Doações recebidas pela ONG. */
export default function DonationsTab({ ngo }: { ngo: NGO }) {
    const [donations, setDonations] = useState<DonationReceipt[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        getDonations({ ngo_uuid: ngo.uuid })
            .then((list) => setDonations([...list].sort((a, b) => new Date(b.donationDate).getTime() - new Date(a.donationDate).getTime())))
            .finally(() => setIsLoading(false));
    }, [ngo.uuid]);

    const total = donations.reduce((acc, donation) => acc + Number(donation.amount || 0), 0);

    return (
        <div style={{ padding: '20px' }}>
            <Card
                titleSection="Doações recebidas"
                subtitleSection={donations.length ? `Total arrecadado: ${formatCurrency(total)}` : undefined}
            >
                {isLoading
                    ? <Loading />
                    : <DynamicTable listData={donations} columns={COLUMNS} itemLabel="doações" />}
            </Card>
        </div>
    );
}

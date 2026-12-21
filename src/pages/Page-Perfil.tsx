import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { faEnvelope, faHandHoldingHeart, faTruck, faUserTie, faBuildingNgo } from '@fortawesome/free-solid-svg-icons';
import { faCalendar } from "@fortawesome/free-regular-svg-icons";
import ContainerPage from "../components/ContainerPage/ContainerPage";
import InfoContactCard from '../components/InfoContactCard/InfoContactCard';
import Card from "../components/Card/Card";
import UserProfileCard from "../components/UserProfileCard/UserProfileCard";
import HistoryCard from "../components/HistoryCard/HistoryCard";
import DonationReceipt from "../components/DonationReceipt/DonationReceipt";
import EntityModal from "../components/Forms/Entity/EntityModal";
import Loading from "../components/Loading/Loading";
import { getAll } from "../services/user.service";
import { getDonationByUuid, getDonations } from "../services/donation.service";
import { useAuth } from "../contexts/AuthContext";
import { UserRole, type DonationReceipt as Donation, type User } from "../interfaces";
import { dataFormatter } from "../utils/dataFormatter";
import { formatCurrency } from "../utils/format";

type PagePerfilProps = {
    /** true em /perfil/me (perfil do usuário logado). */
    isMe?: boolean;
}

function getRoleInfo(user: User) {
    switch (user.role) {
        case UserRole.NGO_MANAGER:
            return { icon: faBuildingNgo, text: user.managedNGO?.trade_name || user.managedNGO?.name || '-', subtext: 'ONG vinculada' };
        case UserRole.SUPPLIER_MANAGER:
            return { icon: faTruck, text: user.managedSupplier?.tradeName || '-', subtext: 'Empresa vinculada' };
        case UserRole.ADMIN:
            return { icon: faUserTie, text: 'Administrador', subtext: 'Perfil' };
        default:
            return { icon: faHandHoldingHeart, text: 'Doador', subtext: 'Perfil' };
    }
}

/** Doações do usuário logado, com o comprovante da doação selecionada. */
function MyDonations({ user }: { user: User }) {
    const [donations, setDonations] = useState<Donation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selected, setSelected] = useState<Donation | null>(null);

    useEffect(() => {
        getDonations({ user_uuid: user.uuid })
            .then((list) => {
                const sorted = [...list].sort((a, b) => new Date(b.donationDate).getTime() - new Date(a.donationDate).getTime());
                setDonations(sorted);
            })
            .finally(() => setIsLoading(false));
    }, [user.uuid]);

    // A listagem não traz a ONG; o detalhe traz.
    const handleSelect = async (donation: Donation) => {
        setSelected(donation);
        const detailed = await getDonationByUuid(donation.uuid);
        if (detailed) setSelected(detailed);
    };

    if (isLoading) return <Card><Loading text="Carregando suas doações..." /></Card>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <HistoryCard
                title="Minhas doações"
                subtitle={donations.length ? "Clique em uma doação para ver o comprovante." : undefined}
                emptyText="Você ainda não fez nenhuma doação. Que tal começar explorando as ONGs?"
                items={donations.map((donation) => ({
                    key: donation.uuid,
                    text: `${formatCurrency(donation.amount)}${donation.ngo ? ` para ${donation.ngo.trade_name || donation.ngo.name}` : ''}`,
                    subtext: dataFormatter(donation.donationDate),
                    active: selected?.uuid === donation.uuid,
                    onClick: () => handleSelect(donation),
                }))}
            />

            {selected && (
                <DonationReceipt
                    id={selected.uuid}
                    date={dataFormatter(selected.donationDate)}
                    ongName={selected.ngo?.trade_name || selected.ngo?.name || 'Carregando...'}
                    donorName={user.username}
                    items={selected.items?.map((item) => ({ name: item.product?.name || 'Item', qtd: item.quantity }))}
                    total={selected.amount}
                    fileUrl={selected.fileUrl}
                />
            )}
        </div>
    );
}

/** Perfil de usuário: o próprio (/perfil/me) ou público (/perfil/user?uuid=...). */
export default function PagePerfil({ isMe = false }: PagePerfilProps) {
    const { user: authUser, refreshUser } = useAuth();
    const [searchParams] = useSearchParams();
    const [publicUser, setPublicUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(!isMe && searchParams.size > 0);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (isMe) return;

        const filters = Object.fromEntries(searchParams.entries());
        if (Object.keys(filters).length === 0) return;

        setIsLoading(true);
        getAll(filters)
            .then((result) => setPublicUser(result[0] || null))
            .finally(() => setIsLoading(false));
    }, [searchParams, isMe]);

    // Em /perfil/me o usuário vem da sessão (a rota é protegida).
    const user = isMe ? authUser : publicUser;

    if (!isMe && searchParams.size === 0) {
        return (
            <Card style={{ maxWidth: '360px', margin: '1rem auto' }}>
                <p>Informe um usuário para visualizar o perfil.</p>
            </Card>
        );
    }

    if (isLoading) return <Loading text="Buscando usuário..." />;

    if (!user) {
        return (
            <Card style={{ maxWidth: '360px', margin: '1rem auto' }}>
                <p>Usuário não encontrado.</p>
            </Card>
        );
    }

    const contactList = [
        isMe
            ? { icon: faEnvelope, text: user.email || 'E-mail não disponível', subtext: 'E-mail' }
            : { icon: faCalendar, text: dataFormatter(user.created_at), subtext: 'Na plataforma desde' },
        getRoleInfo(user),
    ];

    return (
        <>
            <ContainerPage variant="a-left" isPageUser>
                <aside>
                    <UserProfileCard
                        name={user.username}
                        isMe={isMe}
                        onEdit={() => setIsEditing(true)}
                    />
                    <InfoContactCard listContact={contactList} />
                </aside>

                <main>
                    {isMe ? (
                        <MyDonations user={user} />
                    ) : (
                        <Card titleSection="Sobre">
                            <p style={{ color: '#666' }}>O histórico de doações de cada usuário é privado.</p>
                        </Card>
                    )}
                </main>
            </ContainerPage>

            {isEditing && (
                <EntityModal
                    title="Editar perfil"
                    entity={user}
                    typeEntity="user"
                    onClose={() => setIsEditing(false)}
                    onRefresh={refreshUser}
                />
            )}
        </>
    )
}

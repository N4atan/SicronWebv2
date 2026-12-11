import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { faHandHoldingHeart, faTruck, faCogs, faBoxOpen, faHome } from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../../contexts/AuthContext";
import { getAllOngs, getOngByUuid } from "../../services/ong.service";
import { errorProductService, getAllProducts, removeProductFromNGO } from "../../services/product.service";
import type { NGO, NGOProduct, Product } from "../../interfaces";
import Aside from "../../components/Aside/Aside";
import Loading from "../../components/Loading/Loading";
import EntityModal from "../../components/Forms/Entity/EntityModal";
import HomeTab from "./Tabs/HomeTab";
import NeedsTab from "./Tabs/NeedsTab";
import DonationsTab from "./Tabs/DonationsTab";
import SettingsTab from "./Tabs/SettingsTab";
import SuppliersTab from "./Tabs/SuppliersTab";

type Tab = 'home' | 'necessities' | 'donations' | 'suppliers' | 'settings';

/** Painel do gestor de ONG. */
export default function DashboardONG() {
    const { user } = useAuth();
    const [ngo, setNgo] = useState<NGO | null>(null);
    const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
    const [editingNeed, setEditingNeed] = useState<NGOProduct | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [tabActive, setActiveTab] = useState<Tab>('home');

    const loadNGO = useCallback(async () => {
        if (!user?.uuid) return;
        // A sessão já traz a ONG gerenciada; o detalhe (com necessidades) vem de /ngos/:uuid.
        const ngoUuid = user.managedNGO?.uuid || (await getAllOngs({ manager_uuid: user.uuid }))[0]?.uuid;
        setNgo(ngoUuid ? await getOngByUuid(ngoUuid) : null);
    }, [user]);

    // Produtos que têm pelo menos uma oferta de fornecedor podem virar necessidade.
    const loadProducts = useCallback(async () => {
        const products = await getAllProducts();
        setAvailableProducts(products.filter((product) => (product.supplierProducts?.length || 0) > 0));
    }, []);

    useEffect(() => {
        Promise.all([loadNGO(), loadProducts()]).finally(() => setIsLoading(false));
    }, [loadNGO, loadProducts]);

    const refreshAll = () => {
        loadNGO();
        loadProducts(); // o estoque das ofertas muda ao criar/editar necessidades
    };

    const handleAddClick = () => {
        if (availableProducts.length === 0) {
            alert("Ainda não há ofertas de fornecedores disponíveis para adicionar.");
            return;
        }
        setIsAddModalOpen(true);
    };

    const handleRemoveNeed = async (need: NGOProduct) => {
        if (!confirm(`Remover "${need.product?.name}" da lista de necessidades?`)) return;
        const success = await removeProductFromNGO(need.id);
        if (!success) return alert(errorProductService || "Erro ao remover.");
        refreshAll();
    };

    if (isLoading) return <Loading text="Carregando painel..." />;

    if (!ngo) return (
        <div style={{ padding: 50, textAlign: 'center' }}>
            <h2>Você ainda não tem uma ONG cadastrada.</h2>
            <p style={{ marginTop: '1rem' }}><Link to="/cadastro/ong">Cadastre sua ONG</Link> para começar a receber doações.</p>
        </div>
    );

    return (
        <main className="dashboard-layout">
            <Aside
                options={[
                    { label: "Início", icon: faHome, value: "home" },
                    { label: "Necessidades", icon: faHandHoldingHeart, value: "necessities" },
                    { label: "Doações", icon: faBoxOpen, value: "donations" },
                    { label: "Fornecedores", icon: faTruck, value: "suppliers" },
                    { label: "Configurações", icon: faCogs, value: "settings" },
                ]}
                activeTab={tabActive}
                setActiveTab={(value) => setActiveTab(value as Tab)}
            />

            <section className="dashboard-content">
                {tabActive === 'home' && <HomeTab ngo={ngo} onAddClick={handleAddClick} />}

                {tabActive === 'necessities' && (
                    <NeedsTab ngo={ngo} onAddClick={handleAddClick} onDelete={handleRemoveNeed} onEdit={setEditingNeed} />
                )}

                {tabActive === 'donations' && <DonationsTab ngo={ngo} />}

                {tabActive === 'suppliers' && <SuppliersTab ngo={ngo} onCreated={refreshAll} />}

                {tabActive === 'settings' && <SettingsTab ngo={ngo} onSuccess={loadNGO} />}
            </section>

            {editingNeed && (
                <EntityModal
                    title="Editar necessidade"
                    entity={editingNeed}
                    typeEntity="ngoProduct"
                    parentUuid={ngo.uuid}
                    onRefresh={refreshAll}
                    onClose={() => setEditingNeed(null)}
                />
            )}

            {isAddModalOpen && (
                <EntityModal
                    title="Adicionar necessidade"
                    typeEntity="ngoProduct"
                    parentUuid={ngo.uuid}
                    availableOptions={availableProducts}
                    onRefresh={refreshAll}
                    onClose={() => setIsAddModalOpen(false)}
                />
            )}
        </main>
    )
}

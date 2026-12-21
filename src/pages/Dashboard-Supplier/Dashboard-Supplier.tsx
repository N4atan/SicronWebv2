import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { faBoxOpen, faTruckFast, faHome, faCogs } from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../../contexts/AuthContext";
import { getSupplierByUuid, getAllSuppliers } from "../../services/supplier.service";
import { errorProductService, getAllProducts, removeSupplierProduct } from "../../services/product.service";
import type { Product, SupplierProduct, Supplier } from "../../interfaces";
import Aside from "../../components/Aside/Aside";
import Loading from "../../components/Loading/Loading";
import EntityModal from "../../components/Forms/Entity/EntityModal";
import HomeTab from "./Tabs/HomeTab";
import OffersTab from "./Tabs/OffersTab";
import SettingsTab from "./Tabs/SettingsTab";
import CampaignsTab from "./Tabs/CampaignsTab";

type Tab = 'home' | 'ofertas' | 'campanhas' | 'settings';

/** Painel do gestor de fornecedor. */
export default function DashboardSupplier() {
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(true);
    const [supplier, setSupplier] = useState<Supplier | null>(null);
    const [allProducts, setAllProducts] = useState<Product[]>([]);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingOffer, setEditingOffer] = useState<SupplierProduct | null>(null);
    const [tabActive, setTabActive] = useState<Tab>('home');

    const loadData = useCallback(async () => {
        if (!user?.uuid) return;
        const supplierUuid = user.managedSupplier?.uuid || (await getAllSuppliers({ manager_uuid: user.uuid }))[0]?.uuid;
        const [detailed, products] = await Promise.all([
            supplierUuid ? getSupplierByUuid(supplierUuid) : Promise.resolve(null),
            getAllProducts(),
        ]);
        setSupplier(detailed);
        setAllProducts(products);
    }, [user]);

    useEffect(() => {
        loadData().finally(() => setIsLoading(false));
    }, [loadData]);

    // Só aparecem no "Adicionar oferta" os produtos que a empresa ainda não oferta.
    const offeredNames = new Set((supplier?.products || []).map((offer) => offer.product?.name));
    const productsToOffer = allProducts.filter((product) => !offeredNames.has(product.name));

    const handleAddClick = () => {
        if (productsToOffer.length === 0) {
            alert("Não há produtos novos no catálogo para ofertar. Peça ao administrador para cadastrar o produto.");
            return;
        }
        setIsAddModalOpen(true);
    };

    const handleRemoveOffer = async (offer: SupplierProduct) => {
        if (!confirm(`Remover a oferta de "${offer.product?.name}"?`)) return;
        const success = await removeSupplierProduct(offer.id);
        if (!success) return alert(errorProductService || "Erro ao remover. A oferta pode estar vinculada a uma necessidade de ONG.");
        loadData();
    };

    if (isLoading) return <Loading text="Carregando painel..." />;

    if (!supplier) return (
        <div style={{ padding: 50, textAlign: 'center' }}>
            <h2>Você ainda não tem uma empresa cadastrada.</h2>
            <p style={{ marginTop: '1rem' }}><Link to="/cadastro/supplier">Cadastre sua empresa</Link> para ofertar produtos às ONGs.</p>
        </div>
    );

    return (
        <main className="dashboard-layout">
            <Aside
                options={[
                    { label: "Início", icon: faHome, value: 'home' },
                    { label: 'Ofertas', icon: faBoxOpen, value: 'ofertas' },
                    { label: 'Campanhas', icon: faTruckFast, value: 'campanhas' },
                    { label: 'Configurações', icon: faCogs, value: 'settings' }
                ]}
                activeTab={tabActive}
                setActiveTab={(value) => setTabActive(value as Tab)}
            />

            <section className="dashboard-content">
                {tabActive === 'home' && <HomeTab supplier={supplier} onAddClick={handleAddClick} />}

                {tabActive === 'ofertas' && (
                    <OffersTab supplier={supplier} onDelete={handleRemoveOffer} onEdit={setEditingOffer} onAddClick={handleAddClick} />
                )}

                {tabActive === 'campanhas' && <CampaignsTab supplier={supplier} />}

                {tabActive === 'settings' && <SettingsTab supplier={supplier} onSuccess={loadData} />}
            </section>

            {editingOffer && (
                <EntityModal
                    title="Editar oferta"
                    entity={editingOffer}
                    typeEntity="supplierProduct"
                    parentUuid={supplier.uuid}
                    onClose={() => setEditingOffer(null)}
                    onRefresh={loadData}
                />
            )}

            {isAddModalOpen && (
                <EntityModal
                    title="Adicionar oferta"
                    typeEntity="supplierProduct"
                    parentUuid={supplier.uuid}
                    availableOptions={productsToOffer}
                    onClose={() => setIsAddModalOpen(false)}
                    onRefresh={loadData}
                />
            )}
        </main>
    )
}

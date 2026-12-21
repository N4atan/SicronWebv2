import { useCallback, useEffect, useState } from "react";
import { faHome, faUsers, faHandHoldingHeart, faTruck, faBoxOpen } from "@fortawesome/free-solid-svg-icons";
import { getAll as getAllUsers } from "../../services/user.service";
import { getAllOngs } from "../../services/ong.service";
import { getAllSuppliers } from "../../services/supplier.service";
import { getAllProducts } from "../../services/product.service";
import type { User, NGO, Supplier, Product } from "../../interfaces";
import Aside from "../../components/Aside/Aside";
import TabRegistro from "./Tabs/Tab-Registros/Tab-Registros";
import TabOngs from "./Tabs/Tab-Ongs/Tab-Ongs";
import TabFornecedores from "./Tabs/Tab-Fornecedores/Tab-Fornecedores";
import TabProdutos from "./Tabs/Tab-Produtos/Tab-Produtos";

export type EntityType = 'user' | 'ong' | 'supplier' | 'product';

type Tab = 'home' | 'ongs' | 'fornecedores' | 'produtos' | 'usuarios';

/** Painel do administrador: aprovações e gestão de todos os cadastros. */
export default function DashboardAdmin() {
    const [isLoading, setIsLoading] = useState(true);
    const [dataUsers, setDataUsers] = useState<User[]>([]);
    const [dataOngs, setDataOngs] = useState<NGO[]>([]);
    const [dataSuppliers, setDataSuppliers] = useState<Supplier[]>([]);
    const [dataProducts, setDataProducts] = useState<Product[]>([]);
    const [tabActive, setTabActive] = useState<Tab>('home');

    /** Recarrega a lista de um tipo de entidade. */
    const fetchData = useCallback(async (entity: EntityType) => {
        switch (entity) {
            case 'user': setDataUsers(await getAllUsers()); break;
            case 'ong': setDataOngs(await getAllOngs()); break;
            case 'supplier': setDataSuppliers(await getAllSuppliers()); break;
            case 'product': setDataProducts(await getAllProducts()); break;
        }
    }, []);

    useEffect(() => {
        Promise.all([fetchData('user'), fetchData('ong'), fetchData('supplier'), fetchData('product')])
            .finally(() => setIsLoading(false));
    }, [fetchData]);

    return (
        <main className="dashboard-layout">
            <Aside
                options={[
                    { label: 'Visão geral', icon: faHome, value: 'home' },
                    { label: 'ONGs', icon: faHandHoldingHeart, value: 'ongs' },
                    { label: 'Fornecedores', icon: faTruck, value: 'fornecedores' },
                    { label: 'Produtos', icon: faBoxOpen, value: 'produtos' },
                    { label: 'Usuários', icon: faUsers, value: 'usuarios' },
                ]}
                activeTab={tabActive}
                setActiveTab={(value) => setTabActive(value as Tab)}
            />

            <section className="dashboard-content">
                {tabActive === 'home' && (
                    <TabRegistro
                        onRefreshData={fetchData}
                        isLoading={isLoading}
                        dataUsers={dataUsers}
                        dataOngs={dataOngs}
                        dataSuppliers={dataSuppliers}
                        dataProducts={dataProducts}
                    />
                )}

                {tabActive === 'usuarios' && (
                    <TabRegistro
                        sections={['user']}
                        onRefreshData={fetchData}
                        isLoading={isLoading}
                        dataUsers={dataUsers}
                        dataOngs={dataOngs}
                        dataSuppliers={dataSuppliers}
                        dataProducts={dataProducts}
                    />
                )}

                {tabActive === 'ongs' && (
                    <TabOngs dataOngs={dataOngs} isLoading={isLoading} onRefreshData={fetchData} />
                )}

                {tabActive === 'fornecedores' && (
                    <TabFornecedores dataSuppliers={dataSuppliers} isLoading={isLoading} onRefreshData={fetchData} />
                )}

                {tabActive === 'produtos' && (
                    <TabProdutos products={dataProducts} isLoading={isLoading} onRefreshData={fetchData} />
                )}
            </section>
        </main>
    );
}

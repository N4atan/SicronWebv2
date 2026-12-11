import { useState, useMemo, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { faEnvelope, faLocationDot, faPhone } from "@fortawesome/free-solid-svg-icons";
import { faCalendar } from "@fortawesome/free-regular-svg-icons";
import ContainerPage from "../components/ContainerPage/ContainerPage";
import ProfileCard from "../components/ProfileCard/ProfileCard";
import InfoContactCard from "../components/InfoContactCard/InfoContactCard";
import Card from "../components/Card/Card";
import ContatoForm from "../components/Forms/Contato/Contato";
import Cart from "../components/Cart/Cart";
import ListaItens from "../components/ListaItens/ListaItens";
import Loading from "../components/Loading/Loading";
import RevealOnScroll from "../components/RevealOnScroll/RevealOnScroll";
import { getAllOngs, getOngByUuid } from "../services/ong.service";
import { createDonation, errorDonationService } from "../services/donation.service";
import { useAuth } from "../contexts/AuthContext";
import type { NGO, ViewProduct } from "../interfaces";
import { dataFormatter } from "../utils/dataFormatter";

type Tab = 'sobre' | 'doar' | 'contato';

const TABS: { value: Tab; label: string }[] = [
    { value: 'sobre', label: 'Sobre' },
    { value: 'doar', label: 'Doar' },
    { value: 'contato', label: 'Contato' },
];

/**
 * O backend exige um link de comprovante (fileUrl) em cada doação, mas o site
 * ainda não tem upload de arquivos. Enquanto isso, a doação é registrada com
 * este marcador, que indica "comprovante pendente".
 */
const PENDING_RECEIPT = "comprovante-pendente";

/** Converte as necessidades da ONG para o formato exibido na lista. Esconde metas já atingidas. */
function toViewProducts(ong: NGO): ViewProduct[] {
    return (ong.products || [])
        .filter((ngoProduct) => ngoProduct.active !== false)
        .map((ngoProduct) => ({
            uuid: ngoProduct.product?.uuid || "",
            name: ngoProduct.product?.name || "Item",
            description: ngoProduct.notes || ngoProduct.product?.description || "Ajude com a doação deste item.",
            tag: ngoProduct.product?.category || "Geral",
            price: Number(ngoProduct.supplierProduct?.price || 0),
            qtd: ngoProduct.quantity || 1,
            collected: ngoProduct.collected_quantity || 0,
        }))
        .filter((item) => item.uuid && (item.collected || 0) < item.qtd);
}

/** Perfil público de uma ONG: /perfil/ong?uuid=... (ou ?nome=... para links antigos). */
export default function PageONG() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const uuidParam = searchParams.get('uuid');
    const nameParam = searchParams.get('nome');

    const [ongData, setOngData] = useState<NGO | undefined>(location.state?.ong as NGO | undefined);
    const [isLoading, setIsLoading] = useState<boolean>(!!uuidParam || !!nameParam);
    const [isDonating, setIsDonating] = useState(false);
    const [tab, setTab] = useState<Tab>('sobre');
    const [cartList, setCartList] = useState<ViewProduct[]>([]);

    const fetchData = useCallback(async () => {
        try {
            let uuid = uuidParam;

            // Links antigos usam o nome fantasia; descobre o UUID a partir dele.
            if (!uuid && nameParam) {
                const result = await getAllOngs({ trade_name: nameParam });
                uuid = result[0]?.uuid || null;
            }

            if (uuid) {
                const data = await getOngByUuid(uuid);
                if (data) setOngData(data);
            }
        } finally {
            setIsLoading(false);
        }
    }, [uuidParam, nameParam]);

    useEffect(() => {
        if (uuidParam || nameParam) fetchData();
    }, [fetchData, uuidParam, nameParam]);

    const productsList = useMemo(() => (ongData ? toViewProducts(ongData) : []), [ongData]);

    const ongName = ongData?.trade_name || ongData?.name || "ONG";
    const ongEmail = ongData?.contact_email;

    const listContactInfo = useMemo(() => [
        { icon: faCalendar, text: dataFormatter(ongData?.creation_date), subtext: 'Na plataforma desde' },
        { icon: faLocationDot, text: ongData?.local || "Local não informado", subtext: 'Localização' },
    ], [ongData]);

    const listContactMethods = useMemo(() => [
        { icon: faEnvelope, text: ongEmail || "E-mail não informado", subtext: 'E-mail' },
        { icon: faPhone, text: ongData?.phone_number || "Telefone não informado", subtext: 'Telefone' },
    ], [ongData, ongEmail]);

    const handleAddToCart = (item: ViewProduct) => {
        const maxDonatable = item.qtd - (item.collected || 0);

        setCartList((prevItems) => {
            const existing = prevItems.find((cartItem) => cartItem.uuid === item.uuid);

            if (!existing) {
                if (maxDonatable < 1) {
                    alert("Esta meta já foi atingida!");
                    return prevItems;
                }
                // No carrinho, 'qtd' é a quantidade escolhida (no catálogo é a meta da ONG).
                return [...prevItems, { ...item, qtd: 1 }];
            }

            if (existing.qtd + 1 > maxDonatable) {
                alert(`Quantidade máxima atingida! Faltam apenas ${maxDonatable} para completar a meta.`);
                return prevItems;
            }

            return prevItems.map((cartItem) =>
                cartItem.uuid === item.uuid ? { ...cartItem, qtd: cartItem.qtd + 1 } : cartItem
            );
        });
    }

    const handleCheckout = async () => {
        if (!ongData?.uuid) {
            alert("Erro: ONG não encontrada.");
            return;
        }

        // Doações ficam vinculadas à conta do doador.
        if (!user) {
            alert("Entre na sua conta para finalizar a doação.");
            navigate('/entrar', { state: { from: `/perfil/ong?uuid=${ongData.uuid}` } });
            return;
        }

        if (cartList.length === 0) {
            alert("Sua caixinha está vazia.");
            return;
        }

        setIsDonating(true);
        try {
            const success = await createDonation({
                ngo_uuid: ongData.uuid,
                items: cartList.map((item) => ({ product_uuid: item.uuid, quantity: item.qtd })),
                fileUrl: PENDING_RECEIPT,
            });

            if (!success) {
                alert(errorDonationService || "Houve um erro ao processar sua doação. Tente novamente.");
                return;
            }

            alert("Doação registrada com sucesso! Obrigado. Você pode acompanhá-la em Meu Perfil.");
            setCartList([]);
            const refreshed = await getOngByUuid(ongData.uuid);
            if (refreshed) setOngData(refreshed);
        } finally {
            setIsDonating(false);
        }
    };

    if (isLoading) return <Loading text="Carregando perfil..." />;

    if (!ongData) {
        return (
            <Card style={{ maxWidth: '360px', margin: '2rem auto', textAlign: 'center' }}>
                <p>ONG não encontrada ou não especificada.</p>
                <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '1rem' }}>
                    Escolha uma ONG na página <Link to="/ongs">Explorar ONGs</Link>.
                </p>
            </Card>
        );
    }

    return (
        <>
            <RevealOnScroll threshold={0.1}>
                <ProfileCard name={ongName} tags={[ongData.area || "Geral"]} />
            </RevealOnScroll>

            <RevealOnScroll threshold={0.1} delay={0.2}>
                <ContainerPage variant={tab === 'doar' ? "a-right" : 'a-left'}>
                    <nav className="tabs-nav" aria-label="Seções do perfil da ONG">
                        {TABS.map(({ value, label }) => (
                            <div className="radio-tab-item" key={value}>
                                <input
                                    type="radio" id={`nav-${value}`} name="nav-view"
                                    value={value} checked={tab === value}
                                    onChange={() => setTab(value)}
                                />
                                <label htmlFor={`nav-${value}`}>{label}</label>
                            </div>
                        ))}
                    </nav>

                    {tab === 'sobre' && (
                        <>
                            <aside>
                                <InfoContactCard listContact={listContactInfo} />
                            </aside>
                            <main>
                                <Card titleSection="Nossa Missão">
                                    <p style={{ whiteSpace: 'pre-line' }}>{ongData.description || "Descrição não disponível."}</p>
                                </Card>
                            </main>
                        </>
                    )}

                    {tab === 'doar' && (
                        <>
                            <aside>
                                <Cart
                                    datalist={cartList}
                                    onClearCart={() => setCartList([])}
                                    onCheckout={handleCheckout}
                                    isLoading={isDonating}
                                />
                            </aside>
                            <main>
                                <Card titleSection="Itens Necessários" subtitleSection="Ajude-nos a fazer a diferença.">
                                    {productsList.length > 0 ? (
                                        <ListaItens datalist={productsList} onAddCart={handleAddToCart} />
                                    ) : (
                                        <p style={{ padding: '20px', color: '#777' }}>Esta ONG não tem itens pendentes no momento.</p>
                                    )}
                                </Card>
                            </main>
                        </>
                    )}

                    {tab === 'contato' && (
                        <>
                            <aside>
                                <InfoContactCard listContact={listContactMethods} />
                            </aside>
                            <main>
                                <Card titleSection="Entre em Contato" subtitleSection={`Sua mensagem será enviada para ${ongName}.`}>
                                    <ContatoForm recipientEmail={ongEmail} />
                                </Card>
                            </main>
                        </>
                    )}
                </ContainerPage>
            </RevealOnScroll>
        </>
    )
}

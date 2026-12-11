import { useEffect, useState, useMemo } from "react";
import Card from "../../../components/Card/Card";
import Input from "../../../components/Inputs/Input/Input";
import Loading from "../../../components/Loading/Loading";
import OfferCard, { type Offer } from "../../../components/OfferCard/OfferCard";
import EntityModal from "../../../components/Forms/Entity/EntityModal";
import { getAllProducts } from "../../../services/product.service";
import type { NGO } from "../../../interfaces";
import { normalizeText } from "../../../utils/format";

type Props = {
    ngo: NGO;
    /** Chamado depois que uma oferta vira necessidade da ONG. */
    onCreated: () => void;
};

/** Ofertas de fornecedores que a ONG pode transformar em necessidades. */
export default function SuppliersTab({ ngo, onCreated }: Props) {
    const [offers, setOffers] = useState<Offer[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterProduct, setFilterProduct] = useState("");
    const [filterSupplier, setFilterSupplier] = useState("");
    const [filterLocal, setFilterLocal] = useState("");
    const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);

    const loadOffers = async () => {
        setIsLoading(true);
        const products = await getAllProducts();
        // Produto -> ofertas dos fornecedores (uma linha por oferta)
        setOffers(products.flatMap((product) =>
            (product.supplierProducts || []).map((supplierProduct) => ({ product, supplierProduct }))
        ));
        setIsLoading(false);
    };

    useEffect(() => {
        loadOffers();
    }, []);

    const filteredOffers = useMemo(() => {
        const product = normalizeText(filterProduct);
        const supplier = normalizeText(filterSupplier);
        const local = normalizeText(filterLocal);

        return offers.filter(({ product: p, supplierProduct: sp }) => {
            const supplierName = normalizeText(`${sp.supplier?.tradeName ?? ''} ${sp.supplier?.companyName ?? ''}`);
            const supplierLocal = normalizeText(`${sp.supplier?.city ?? ''} ${sp.supplier?.state ?? ''}`);
            return normalizeText(p.name).includes(product) && supplierName.includes(supplier) && supplierLocal.includes(local);
        });
    }, [offers, filterProduct, filterSupplier, filterLocal]);

    const handleCreated = () => {
        setSelectedOffer(null);
        loadOffers(); // o estoque reservado diminui
        onCreated();
    };

    if (isLoading) return <Loading text="Carregando ofertas..." />;

    return (
        <div style={{ padding: '20px' }}>
            <Card titleSection="Ofertas disponíveis" subtitleSection="Explore ofertas de fornecedores parceiros e reserve itens para as suas necessidades.">
                <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '20px' }}>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                        <Input placeholder="Buscar por produto..." aria-label="Buscar por produto" value={filterProduct} onChange={(e) => setFilterProduct(e.target.value)} />
                    </div>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                        <Input placeholder="Fornecedor..." aria-label="Buscar por fornecedor" value={filterSupplier} onChange={(e) => setFilterSupplier(e.target.value)} />
                    </div>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                        <Input placeholder="Cidade/Estado..." aria-label="Buscar por cidade ou estado" value={filterLocal} onChange={(e) => setFilterLocal(e.target.value)} />
                    </div>
                </div>

                {filteredOffers.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
                        {offers.length === 0 ? 'Ainda não há ofertas de fornecedores.' : 'Nenhuma oferta encontrada com estes filtros.'}
                    </p>
                ) : (
                    filteredOffers.map((offer) => (
                        <OfferCard
                            key={offer.supplierProduct.id}
                            offer={offer}
                            onSelect={() => setSelectedOffer(offer)}
                        />
                    ))
                )}
            </Card>

            {selectedOffer && (
                <EntityModal
                    title="Adicionar necessidade"
                    typeEntity="ngoProduct"
                    parentUuid={ngo.uuid}
                    availableOptions={[selectedOffer.product]}
                    // Pré-seleciona a oferta escolhida ("Produto::idDaOferta").
                    entity={{ name: `${selectedOffer.product.name}::${selectedOffer.supplierProduct.id}` }}
                    onRefresh={handleCreated}
                    onClose={() => setSelectedOffer(null)}
                />
            )}
        </div>
    );
}

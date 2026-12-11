import { faMapMarkerAlt } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { Product, SupplierProduct } from "../../interfaces";
import { formatCurrency } from "../../utils/format";
import './OfferCard.css';

export interface Offer {
    product: Product;
    supplierProduct: SupplierProduct;
}

interface OfferCardProps {
    offer: Offer;
    onSelect: () => void;
}

/** Uma oferta de fornecedor (produto, preço e estoque). */
export default function OfferCard({ offer, onSelect }: OfferCardProps) {
    const { product, supplierProduct } = offer;
    const supplier = supplierProduct.supplier;
    const location = [supplier?.city, supplier?.state].filter(Boolean).join(' - ');
    const outOfStock = supplierProduct.availableQuantity <= 0;

    return (
        <div className="offer-card">
            <div className="offer-info-left">
                <h3 className="product-name">{product.name}</h3>
                <h4 className="supplier-name">{supplier?.tradeName || supplier?.companyName || "Fornecedor"}</h4>
                <p className="supplier-local">
                    <FontAwesomeIcon icon={faMapMarkerAlt} size="xs" />
                    {location || "Localização não informada"}
                </p>
            </div>

            <div className="offer-info-center">
                <span className="offer-price-label">Valor unitário</span>
                <span className="offer-price-value">{formatCurrency(supplierProduct.price)}</span>
                <span className="offer-stock">Disp: {supplierProduct.availableQuantity} un.</span>
            </div>

            <div className="offer-action-right">
                <button className="btn-select-offer" onClick={onSelect} disabled={outOfStock}>
                    {outOfStock ? 'Sem estoque' : 'Selecionar'}
                </button>
            </div>
        </div>
    )
}

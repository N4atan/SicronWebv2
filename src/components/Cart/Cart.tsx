import { faBoxOpen } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Button from "../Button/Button";
import Card from "../Card/Card";
import type { ViewProduct } from "../../interfaces";
import { formatCurrency } from "../../utils/format";
import './Cart.css'

type Props = {
    datalist: ViewProduct[];
    onClearCart: () => void;
    onCheckout?: () => void;
    isLoading?: boolean;
}

/** "Caixinha" de doações: itens escolhidos pelo doador antes de finalizar. */
export default function Cart({ datalist, onClearCart, onCheckout, isLoading }: Props) {
    const total = datalist.reduce((acc, item) => acc + item.price * item.qtd, 0);

    return (
        <Card titleSection='Caixinha de Doações'>
            {datalist.length === 0 ? (
                <div className="container-empty">
                    <FontAwesomeIcon icon={faBoxOpen} size="2x" color="#333" />
                    <p>Sua caixinha está vazia!</p>
                </div>
            ) : (
                <>
                    <ul className="cart-list">
                        {datalist.map((item) => (
                            <li key={item.uuid}>
                                <div className="item-cart">
                                    <div className="item-cart-row">
                                        <span className="item-name">{item.name}</span>
                                        <span className="item-fprice">{formatCurrency(item.price * item.qtd)}</span>
                                    </div>
                                    <span className="item-details">{`${item.qtd} x ${formatCurrency(item.price)}`}</span>
                                </div>
                            </li>
                        ))}
                    </ul>

                    <div className="cart-footer">
                        <span>Total</span>
                        <span>{formatCurrency(total)}</span>
                    </div>

                    <Button
                        variant="primary"
                        text={isLoading ? "Processando..." : "Finalizar Doação"}
                        style={{ width: '100%', marginBottom: '0.8rem', opacity: isLoading ? 0.7 : 1 }}
                        onClick={onCheckout}
                        disabled={isLoading}
                    />
                    <Button
                        variant="secondary"
                        text="Limpar Caixinha"
                        style={{ width: '100%' }}
                        onClick={onClearCart}
                        disabled={isLoading}
                    />
                </>
            )}
        </Card>
    )
}

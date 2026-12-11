import { faBook, faKitMedical, faUtensils, faSoap, faShirt, faCouch, faLaptop, faBoxOpen, faPaw, faBaby, faShoePrints, faBroom, faPuzzlePiece, faBed, faBlender } from "@fortawesome/free-solid-svg-icons";
import { faHeart } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ViewProduct } from "../../interfaces";
import { formatCurrency } from "../../utils/format";
import './ListaItens.css'

type Props = {
    datalist: ViewProduct[];
    onAddCart: (item: ViewProduct) => void;
};

// Ícone por categoria (mesmas categorias de utils/productSchema.ts).
const CATEGORY_ICONS = {
    'Alimento': faUtensils,
    'Medicamento': faKitMedical,
    'Equipamentos de Saúde': faKitMedical,
    'Higiene Pessoal': faSoap,
    'Limpeza': faBroom,
    'Roupas': faShirt,
    'Calçados': faShoePrints,
    'Material Escolar': faBook,
    'Brinquedos': faPuzzlePiece,
    'Cobertores': faBed,
    'Móveis': faCouch,
    'Eletrodomésticos': faBlender,
    'Utensílios Domésticos': faBlender,
    'Produtos para Bebê': faBaby,
    'Ração para Animais': faPaw,
    'Tecnologia': faLaptop,
} as const;

function getIcon(tag: string) {
    return CATEGORY_ICONS[tag as keyof typeof CATEGORY_ICONS] || faBoxOpen;
}

/** Lista de necessidades da ONG com barra de progresso da meta. */
export default function ListaItens({ datalist, onAddCart }: Props) {
    return (
        <ul className="lista-itens">
            {datalist.map((item) => {
                const meta = item.qtd || 1;
                const doado = item.collected || 0;
                const percent = Math.min((doado / meta) * 100, 100);
                const completed = percent >= 100;

                return (
                    <li key={item.uuid} className="container-li">
                        <div className="container-icon" aria-hidden="true">
                            <FontAwesomeIcon icon={getIcon(item.tag)} />
                        </div>

                        <div className="container-texts">
                            <div>
                                <span className="i-name">{item.name}</span>
                                <span className="i-price">{formatCurrency(item.price)}</span>
                            </div>

                            <span className="i-desc">{item.description}</span>

                            <div style={{ marginTop: '10px', fontSize: '0.8rem', color: '#666', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                    <span>Doado: {doado}</span>
                                    <span>Meta: {meta}</span>
                                </div>
                                <div
                                    role="progressbar"
                                    aria-label={`Progresso da meta de ${item.name}`}
                                    aria-valuemin={0}
                                    aria-valuemax={meta}
                                    aria-valuenow={doado}
                                    style={{ width: '100%', height: '8px', background: '#e0e0e0', borderRadius: '4px', overflow: 'hidden' }}
                                >
                                    <div style={{ width: `${percent}%`, height: '100%', background: '#2BB673', transition: 'width 0.5s ease' }} />
                                </div>
                            </div>

                            <button
                                className="btn-donation"
                                onClick={() => onAddCart(item)}
                                style={{
                                    marginTop: '15px',
                                    backgroundColor: completed ? '#ccc' : undefined,
                                    cursor: completed ? 'not-allowed' : 'pointer'
                                }}
                                disabled={completed}
                            >
                                <FontAwesomeIcon icon={faHeart} />
                                {completed ? " Meta atingida" : " Doar"}
                            </button>
                        </div>
                    </li>
                );
            })}
        </ul>
    )
}

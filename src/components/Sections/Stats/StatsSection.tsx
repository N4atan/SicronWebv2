import { useEffect, useState } from "react";
import "./StatsSection.css";
import { getAllOngs } from "../../../services/ong.service";
import { getAllSuppliers } from "../../../services/supplier.service";
import { getAllProducts } from "../../../services/product.service";
import { isApproved } from "../../../utils/status";
import { normalizeText } from "../../../utils/format";

type Stat = { number: string; label: string };

const EMPTY = '—';

/** Números reais da plataforma, calculados a partir das rotas públicas da API. */
export default function StatsSection() {
    const [stats, setStats] = useState<Stat[]>([
        { number: EMPTY, label: "ONGs Verificadas" },
        { number: EMPTY, label: "Cidades Alcançadas" },
        { number: EMPTY, label: "Fornecedores Parceiros" },
        { number: EMPTY, label: "Produtos no Catálogo" },
    ]);

    useEffect(() => {
        Promise.all([getAllOngs(), getAllSuppliers(), getAllProducts()]).then(([ngos, suppliers, products]) => {
            const approvedNgos = ngos.filter((ngo) => isApproved(ngo.status));
            const cities = new Set(approvedNgos.map((ngo) => normalizeText(ngo.local)).filter(Boolean));
            const approvedSuppliers = suppliers.filter((s) => isApproved(s.status));

            setStats([
                { number: String(approvedNgos.length), label: "ONGs Verificadas" },
                { number: String(cities.size), label: "Cidades Alcançadas" },
                { number: String(approvedSuppliers.length), label: "Fornecedores Parceiros" },
                { number: String(products.length), label: "Produtos no Catálogo" },
            ]);
        });
    }, []);

    return (
        <section className="stats-section" aria-label="A plataforma em números">
            <div className="stats-container">
                {stats.map((stat, index) => (
                    <div key={stat.label} className={`stat-item ${index !== stats.length - 1 ? "with-divider" : ""}`}>
                        <h2 className="stat-number">{stat.number}</h2>
                        <p className="stat-label">{stat.label}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}

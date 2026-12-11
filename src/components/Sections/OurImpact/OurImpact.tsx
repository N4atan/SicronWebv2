import "./OurImpact.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllOngs } from "../../../services/ong.service";
import type { NGO } from "../../../interfaces";
import { isApproved } from "../../../utils/status";
import OngRequestCard from "../../OngRequestCard/OngRequestCard";

/** As 3 ONGs aprovadas mais recentes. */
export default function OurImpact() {
    const [ngos, setNgos] = useState<NGO[]>([]);

    useEffect(() => {
        getAllOngs().then((list) => {
            const latest = list
                .filter((ngo) => isApproved(ngo.status))
                .sort((a, b) => {
                    const dateA = a.creation_date ? new Date(a.creation_date).getTime() : 0;
                    const dateB = b.creation_date ? new Date(b.creation_date).getTime() : 0;
                    return dateB - dateA;
                })
                .slice(0, 3);
            setNgos(latest);
        });
    }, []);

    return (
        <section className="featured-section">
            <div className="featured-header">
                <h2 className="title-section">ONGs em Destaque</h2>
                <Link to="/ongs" className="view-all-link">Ver todas &rarr;</Link>
            </div>

            {ngos.length === 0 ? (
                <p style={{ color: '#666' }}>As ONGs aprovadas aparecerão aqui.</p>
            ) : (
                <div className="ngo-grid">
                    {ngos.map((ngo) => (
                        <OngRequestCard key={ngo.uuid} ongRequest={ngo} />
                    ))}
                </div>
            )}
        </section>
    );
}

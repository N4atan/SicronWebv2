import { useEffect, useMemo, useState } from "react";
import './ExploreOngs.css'
import Input from '../../components/Inputs/Input/Input';
import OngRequestCard from '../../components/OngRequestCard/OngRequestCard';
import Loading from '../../components/Loading/Loading';
import { getAllOngs } from "../../services/ong.service";
import type { NGO } from "../../interfaces";
import { AREAS_OPTIONS } from "../../utils/ngoSchemas";
import { isApproved } from "../../utils/status";
import { normalizeText } from "../../utils/format";

const ALL_AREAS = 'Todas as causas';

/** Lista pública das ONGs aprovadas, com busca por nome e filtro por causa. */
export default function ExploreOngs() {
    const [isLoading, setIsLoading] = useState(true);
    const [ongs, setOngs] = useState<NGO[]>([]);
    const [searchName, setSearchName] = useState('');
    const [searchArea, setSearchArea] = useState(ALL_AREAS);

    // A API só faz busca por nome exato, então carregamos as ONGs uma vez e filtramos aqui.
    useEffect(() => {
        getAllOngs()
            .then((list) => setOngs(list.filter((ong) => isApproved(ong.status))))
            .finally(() => setIsLoading(false));
    }, []);

    const filteredOngs = useMemo(() => {
        const search = normalizeText(searchName.trim());
        return ongs.filter((ong) => {
            const matchesName = !search
                || normalizeText(ong.trade_name).includes(search)
                || normalizeText(ong.name).includes(search);
            const matchesArea = searchArea === ALL_AREAS || ong.area === searchArea;
            return matchesName && matchesArea;
        });
    }, [ongs, searchName, searchArea]);

    return (
        <>
            <div className='container-text'>
                <h1>Encontre a causa que move o seu coração.</h1>
                <h2>Explore nossa rede de ONGs parceiras, conheça suas histórias e descubra como a sua doação pode transformar vidas hoje mesmo.</h2>
            </div>

            <main className="container-page-explorer">
                <aside>
                    <details className="group-details" open>
                        <summary className="custom-summary">
                            <span>Facilite a Busca</span>
                            <span className="icon" aria-hidden="true">▼</span>
                        </summary>

                        <div className="content">
                            <Input
                                variant="default"
                                label="Nome da ONG:"
                                value={searchName}
                                onChange={(e) => setSearchName(e.target.value)}
                                placeholder="Digite o nome..."
                            />

                            <Input
                                variant="selection"
                                label="Qual a causa?"
                                options={[ALL_AREAS, ...AREAS_OPTIONS]}
                                value={searchArea}
                                onChange={(e) => setSearchArea(e.target.value)}
                            />
                        </div>
                    </details>
                </aside>

                <div className="container-results-ongs" style={{ position: 'relative', minHeight: '200px' }}>
                    {isLoading && <div style={{ gridColumn: '1 / -1' }}><Loading text="Carregando ONGs..." /></div>}

                    {!isLoading && filteredOngs.length === 0 && (
                        <div style={{ padding: '40px', textAlign: 'center', width: '100%', color: '#666', gridColumn: '1 / -1' }}>
                            <p>{ongs.length === 0 ? 'Ainda não há ONGs aprovadas na plataforma.' : 'Nenhuma ONG encontrada com esses filtros.'}</p>
                        </div>
                    )}

                    {!isLoading && filteredOngs.map((ong) => (
                        <OngRequestCard key={ong.uuid} ongRequest={ong} variant="public" />
                    ))}
                </div>
            </main>
        </>
    )
}

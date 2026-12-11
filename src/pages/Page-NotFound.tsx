import { useNavigate } from "react-router-dom";
import illustrationUrl from '../assets/icons/not_found.svg';
import Button from "../components/Button/Button";

export default function PageNotFound() {
    const navigate = useNavigate();

    return (
        <main style={{
            maxWidth: '1200px',
            width: '90%',
            margin: '1rem auto',
            minHeight: '80vh',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: "center",
            alignItems: 'center',
            gap: '3rem',
        }}>
            <div style={{ flex: '1 1 280px', display: 'flex', justifyContent: 'center' }}>
                <img
                    src={illustrationUrl}
                    alt=""
                    style={{ width: '100%', maxWidth: '300px', height: 'auto' }}
                />
            </div>

            <div style={{ flex: '1 1 280px', textAlign: 'left' }}>
                <h1 style={{ color: '#1a1a1a', fontSize: '2.5rem', marginBottom: '1rem', lineHeight: '1.2' }}>
                    Ops, essa entrega falhou!
                </h1>

                <p style={{ color: '#555', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '2rem' }}>
                    O SICRON garante que sua doação chegue ao destino, mas infelizmente não conseguimos entregar esta página. Ela deve ter se perdido no caminho.
                </p>

                <Button variant='secondary' text='Voltar para o início' onClick={() => navigate('/')} />
            </div>
        </main>
    )
}

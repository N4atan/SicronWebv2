import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBriefcase, faHandHoldingHeart, faHeart } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import Footer from "../components/Footer/Footer";
import { useAuth } from "../contexts/AuthContext";
import { UserRole } from "../interfaces";
import "./Page-Participe.css";

type Option = {
    icon: IconDefinition;
    title: string;
    text: string;
    to: string;
    cta: string;
};

/** Página "Participe": explica as três formas de usar a plataforma. */
export default function PageParticipe() {
    const { user } = useAuth();

    const options: Option[] = [
        {
            icon: faHeart,
            title: 'Quero doar',
            text: 'Escolha uma ONG, veja os itens que ela precisa e monte sua caixinha de doações.',
            to: '/ongs',
            cta: 'Explorar ONGs',
        },
        {
            icon: faHandHoldingHeart,
            title: 'Represento uma ONG',
            text: 'Cadastre sua organização, publique as necessidades e acompanhe as doações recebidas.',
            to: user?.role === UserRole.NGO_MANAGER ? '/dashboard/ong' : '/cadastro/ong',
            cta: user?.role === UserRole.NGO_MANAGER ? 'Abrir painel da ONG' : 'Cadastrar ONG',
        },
        {
            icon: faBriefcase,
            title: 'Sou fornecedor',
            text: 'Ofereça seus produtos para as ONGs e acompanhe as campanhas que usam suas ofertas.',
            to: user?.role === UserRole.SUPPLIER_MANAGER ? '/dashboard/supplier' : '/cadastro/supplier',
            cta: user?.role === UserRole.SUPPLIER_MANAGER ? 'Abrir painel do fornecedor' : 'Cadastrar empresa',
        },
    ];

    return (
        <>
            <main className="participe-page">
                <header className="participe-header">
                    <h1>Como você quer participar?</h1>
                    <p>
                        O SICRON conecta doadores, ONGs e fornecedores. Escolha o seu papel para começar.
                        {!user && ' Para cadastrar uma ONG ou empresa, você precisa entrar na sua conta primeiro.'}
                    </p>
                </header>

                <div className="participe-grid">
                    {options.map((option) => (
                        <article key={option.title} className="participe-card">
                            <div className="participe-icon">
                                <FontAwesomeIcon icon={option.icon} />
                            </div>
                            <h2>{option.title}</h2>
                            <p>{option.text}</p>
                            <Link to={option.to} className="participe-cta">{option.cta}</Link>
                        </article>
                    ))}
                </div>
            </main>
            <Footer />
        </>
    );
}

import "./Footer.css";
import { Link } from "react-router-dom";
import LogoComponent from "../../assets/icons/Logo.svg?react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-brand">
          <div className="footer-logo">
            <LogoComponent className="footer-logo-icon" />
            <span className="footer-logo-text">SICRON</span>
          </div>
          <p className="footer-desc">
            Unindo cidadãos e as organizações que transformam solidariedade em mudança real.
          </p>
        </div>

        <nav className="footer-links" aria-label="Doar">
          <h4>Doar</h4>
          <ul>
            <li><Link to="/ongs">Explorar ONGs</Link></li>
            <li><Link to="/#how-section">Como funciona</Link></li>
          </ul>
        </nav>

        <nav className="footer-links" aria-label="Participar">
          <h4>Participar</h4>
          <ul>
            <li><Link to="/participe">Formas de participar</Link></li>
            <li><Link to="/cadastro/ong">Cadastrar ONG</Link></li>
            <li><Link to="/cadastro/supplier">Cadastrar empresa</Link></li>
          </ul>
        </nav>

        <nav className="footer-links" aria-label="Conta">
          <h4>Conta</h4>
          <ul>
            <li><Link to="/entrar">Entrar ou criar conta</Link></li>
            <li><Link to="/perfil/me">Meu perfil</Link></li>
            <li><Link to="/#contato">Contato</Link></li>
          </ul>
        </nav>

      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} SICRON. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}

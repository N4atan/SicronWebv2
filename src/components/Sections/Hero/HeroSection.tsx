import "./HeroSection.css";
import heroImage from "../../../assets/images/Kids-happy.jpg";
import Button from "../../Button/Button";
import { useNavigate } from "react-router-dom";

export default function HeroSection() {
  const navigate = useNavigate();

  return (
    <section
      className="hero-section"
      style={{ backgroundImage: `url(${heroImage})` }}
    >
      <div className="hero-overlay"></div>

      <div className="hero-content">
        <h1 className="hero-title">
          Conectando<br />
          Comunidades à<br />
          Solidariedade.
        </h1>

        <p className="hero-subtitle">
          Encontre ONGs verificadas, veja exatamente quais itens elas precisam e faça sua doação em poucos cliques.
        </p>

        <div className="hero-buttons">
          <Button
            variant='primary'
            text="Explorar ONGs"
            onClick={() => navigate('/ongs')}
          />

          <Button
            variant='secondary'
            text='Como funciona'
            onClick={() => document.getElementById('how-section')?.scrollIntoView({ behavior: 'smooth' })}
          />
        </div>
      </div>
    </section>
  );
}

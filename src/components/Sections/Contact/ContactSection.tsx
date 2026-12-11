import "./ContactSection.css";
import ContatoForm from '../../Forms/Contato/Contato';

export default function ContactSection() {
  return (
    <section id="contato" className="contact-section" aria-labelledby="contact-heading">
      <div className="contact-container">
        <div className="contact-left animate-fade-up">
          <h2 id="contact-heading" className="contact-title">Fale com a equipe SICRON</h2>
          <p className="contact-desc">
            Tem uma dúvida, quer cadastrar sua ONG ou ser um fornecedor parceiro? Mande uma mensagem e respondemos por e-mail.
          </p>
        </div>

        <div className="contact-right">
          <div className="form-wrapper-dark animate-fade-up stagger-1">
            <ContatoForm />
          </div>
        </div>
      </div>
    </section>
  );
}

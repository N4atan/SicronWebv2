import { useState, type FormEvent } from 'react';
import Button from '../../Button/Button';
import Input from '../../Inputs/Input/Input';
import './Contato.css';

/** Webhook (n8n) que recebe as mensagens. Configurado em .env.local / variáveis da Vercel. */
const CONTACT_WEBHOOK_URL = import.meta.env.VITE_CONTACT_WEBHOOK_URL as string | undefined;

const DEFAULT_RECIPIENT = 'contato@sicron.com';

interface ContatoFormProps {
    /** Quem recebe a mensagem. Na página de uma ONG, é o e-mail de contato dela. */
    recipientEmail?: string;
}

export default function ContatoForm({ recipientEmail = DEFAULT_RECIPIENT }: ContatoFormProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!name || !email || !message) {
            alert("Por favor, preencha nome, e-mail e mensagem.");
            return;
        }

        if (!CONTACT_WEBHOOK_URL) {
            alert("O envio de mensagens ainda não está configurado. Tente novamente mais tarde.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(CONTACT_WEBHOOK_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sender_name: name,
                    recipient_email: recipientEmail,
                    visitor_email: email, // usado como Reply-To
                    subject: subject || "Novo contato via site",
                    message,
                }),
            });

            if (!response.ok) {
                console.error("Erro no webhook de contato:", response.status);
                alert("Erro ao enviar mensagem. Tente novamente mais tarde.");
                return;
            }

            alert("Mensagem enviada com sucesso!");
            setName('');
            setEmail('');
            setSubject('');
            setMessage('');
        } catch (error) {
            console.error("Erro na requisição:", error);
            alert("Erro de conexão ao enviar a mensagem.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="contact-form" onSubmit={handleSubmit}>
            <div className="input-row">
                <Input
                    variant='default'
                    label='Qual é o seu nome?'
                    type='text'
                    placeholder='Seu nome'
                    autoComplete='name'
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />

                <Input
                    variant='default'
                    label='Seu e-mail:'
                    type='email'
                    placeholder='seu@email.com'
                    autoComplete='email'
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </div>

            <Input
                variant='default'
                label='Qual o assunto?'
                type='text'
                placeholder='Como podemos ajudar?'
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
            />

            <Input
                variant='text-area'
                label='Sua mensagem:'
                placeholder='Escreva sua mensagem aqui'
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
            />

            <Button
                variant='primary'
                type='submit'
                text={loading ? 'Enviando...' : 'Enviar mensagem'}
                disabled={loading}
            />
        </form>
    );
}

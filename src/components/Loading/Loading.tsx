import './Loading.css';

type Props = {
    text?: string;
    size?: number;
};

/** Indicador de carregamento padrão do site (spinner em CSS puro). */
export default function Loading({ text, size = 48 }: Props) {
    return (
        <div className="loading" role="status" aria-live="polite">
            <span className="loading-spinner" style={{ width: size, height: size }} aria-hidden="true" />
            <span className={text ? 'loading-text' : 'sr-only'}>{text || 'Carregando...'}</span>
        </div>
    );
}

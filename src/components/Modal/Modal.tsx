import { useEffect, type ReactNode } from 'react';
import { faX } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Overlay } from '../Overlay/Overlay';
import Button from '../Button/Button';
import './Modal.css'

type Props = {
    title: string;
    children?: ReactNode;
    pText: string;
    sText: string;
    /** Ação do botão principal. Alternativa: pForm, para enviar um formulário pelo id. */
    pEvent?: () => void;
    pForm?: string;
    sEvent: () => void;
    xEvent: () => void;
    isLoading?: boolean;
}

export default function Modal(props: Props) {
    const { isLoading, xEvent } = props;

    // Fecha com Esc (exceto durante o envio).
    useEffect(() => {
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !isLoading) xEvent();
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [isLoading, xEvent]);

    return (
        <Overlay>
            <div className="container-modal" role="dialog" aria-modal="true" aria-label={props.title}>
                <div className="modal-header">
                    <p>{props.title}</p>
                    <button
                        type="button"
                        onClick={xEvent}
                        disabled={isLoading}
                        aria-label="Fechar"
                        style={{ background: 'none', border: 'none', cursor: isLoading ? 'not-allowed' : 'pointer', padding: 4 }}
                    >
                        <FontAwesomeIcon icon={faX} />
                    </button>
                </div>

                <div className="modal-body">
                    {props.children}
                </div>

                <div className="modal-footer">
                    <Button
                        variant='secondary'
                        text={props.sText}
                        onClick={props.sEvent}
                        type='button'
                        disabled={isLoading}
                    />
                    <Button
                        variant='primary'
                        text={props.pText}
                        onClick={props.pEvent}
                        type={props.pForm ? 'submit' : 'button'}
                        form={props.pForm}
                        disabled={isLoading}
                    />
                </div>
            </div>
        </Overlay>
    )
}

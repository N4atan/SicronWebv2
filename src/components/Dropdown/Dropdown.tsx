import { useRef, useState, useEffect, type ReactNode, type MouseEvent } from 'react';
import './Dropdown.css';

interface DropdownItem {
    label: string;
    icon?: ReactNode;
    onClick: () => void;
    color?: string; // Para ações de perigo (ex: excluir)
}

interface DropdownProps {
    trigger: ReactNode;
    /** Texto acessível do botão que abre o menu. */
    label?: string;
    items: DropdownItem[];
}

/** Menu de ações flutuante (usado nas linhas das tabelas). */
export default function Dropdown({ trigger, label = 'Ações', items }: DropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [coords, setCoords] = useState({ top: 0, left: 0 });
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Fecha ao clicar fora ou apertar Esc
    useEffect(() => {
        if (!isOpen) return;

        function handleClickOutside(event: globalThis.MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        function handleKey(event: KeyboardEvent) {
            if (event.key === 'Escape') setIsOpen(false);
        }

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKey);
        };
    }, [isOpen]);

    const handleToggle = (e: MouseEvent<HTMLButtonElement>) => {
        if (isOpen) return setIsOpen(false);

        // Posição fixa para o menu não ser cortado pelo overflow da tabela.
        const rect = e.currentTarget.getBoundingClientRect();
        setCoords({ top: rect.bottom + 5, left: rect.left - 100 });
        setIsOpen(true);
    };

    return (
        <div className="dropdown-container" ref={dropdownRef}>
            <button
                type="button"
                className="dropdown-trigger"
                onClick={handleToggle}
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                style={{ background: 'none', border: 'none', padding: 0 }}
            >
                {trigger}
            </button>

            {isOpen && (
                <div
                    className="dropdown-menu"
                    role="menu"
                    style={{ position: 'fixed', top: coords.top, left: coords.left, zIndex: 9999, width: 'max-content' }}
                >
                    <ul className="dropdown-list">
                        {items.map((item) => (
                            <li key={item.label}>
                                <button
                                    type="button"
                                    role="menuitem"
                                    className="dropdown-item"
                                    onClick={() => {
                                        setIsOpen(false);
                                        item.onClick();
                                    }}
                                    style={{ color: item.color || 'inherit', width: '100%', background: 'none', border: 'none', font: 'inherit' }}
                                >
                                    {item.icon && <span className="dropdown-icon">{item.icon}</span>}
                                    {item.label}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

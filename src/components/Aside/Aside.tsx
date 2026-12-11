import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import './Aside.css';

export interface AsideOption {
    label: string;
    icon: IconDefinition;
    value: string;
}

interface AsideProps {
    options: AsideOption[];
    activeTab: string;
    setActiveTab: (value: string) => void;
}

/** Menu lateral dos painéis (vira uma barra horizontal no celular). */
export default function Aside({ options, activeTab, setActiveTab }: AsideProps) {
    return (
        <aside className="custom-aside">
            <nav aria-label="Seções do painel">
                <ul className="ul-tabs">
                    {options.map((option) => (
                        <li key={option.value}>
                            <button
                                type="button"
                                className={activeTab === option.value ? 'active' : undefined}
                                aria-current={activeTab === option.value ? 'page' : undefined}
                                onClick={() => setActiveTab(option.value)}
                            >
                                <FontAwesomeIcon icon={option.icon} aria-hidden="true" />
                                {option.label}
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
}

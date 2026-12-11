import { useEffect, useRef, useState, type ReactNode } from 'react';

interface RevealOnScrollProps {
    children: ReactNode;
    threshold?: number; // Quanto do elemento precisa estar visível (0 a 1)
    delay?: number;     // Atraso em segundos
}

/** Anima o conteúdo (fade-up) na primeira vez que ele entra na tela. */
export default function RevealOnScroll({ children, threshold = 0.1, delay = 0 }: RevealOnScrollProps) {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect(); // anima só uma vez
                }
            },
            { threshold }
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, [threshold]);

    return (
        <div
            ref={ref}
            className={`reveal-transition ${isVisible ? 'animate-fade-up' : ''}`}
            style={{ transitionDelay: `${delay}s` }}
        >
            {children}
        </div>
    );
}

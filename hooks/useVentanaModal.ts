import { useEffect, useRef } from 'react';

const ENFOCABLES = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Comportamiento estándar de una ventana emergente:
 *  - Esc la cierra.
 *  - Al abrir, el foco entra a la ventana (al primer campo o botón).
 *  - Tab y Shift+Tab dan la vuelta dentro de la ventana (no se escapan detrás).
 *  - Al cerrar, el foco vuelve al botón que la abrió.
 *
 * Uso: const ref = useVentanaModal(abierta, onClose);
 *      <div ref={ref} role="dialog" aria-modal="true" aria-label="…">…</div>
 */
export function useVentanaModal<T extends HTMLElement = HTMLDivElement>(abierta: boolean, onClose: () => void) {
    const ref = useRef<T>(null);
    const cerrar = useRef(onClose);
    cerrar.current = onClose;

    useEffect(() => {
        if (!abierta) return;
        const anterior = document.activeElement as HTMLElement | null;
        const caja = ref.current;
        const primero = caja?.querySelector<HTMLElement>(ENFOCABLES);
        (primero || caja)?.focus();

        const tecla = (e: KeyboardEvent) => {
            if (e.key === 'Escape') { e.stopPropagation(); cerrar.current(); return; }
            if (e.key !== 'Tab' || !ref.current) return;
            const items = Array.from(ref.current.querySelectorAll<HTMLElement>(ENFOCABLES));
            if (items.length === 0) return;
            const ini = items[0], fin = items[items.length - 1];
            if (e.shiftKey && document.activeElement === ini) { e.preventDefault(); fin.focus(); }
            else if (!e.shiftKey && document.activeElement === fin) { e.preventDefault(); ini.focus(); }
        };
        document.addEventListener('keydown', tecla);
        return () => {
            document.removeEventListener('keydown', tecla);
            anterior?.focus?.();
        };
    }, [abierta]);

    return ref;
}

export default useVentanaModal;

import React, { useState } from 'react';
import { C } from './panelTheme';
import { useData } from '../contexts/DataContext';

/**
 * Aviso rojo arriba de cualquier pantalla del panel cuando NO se pudieron cargar
 * las órdenes. Sin esto, el taller veía «Sin trabajos» y podía creer que no había
 * pedidos, cuando en realidad no había conexión.
 */
export const AvisoCargaFallida: React.FC = () => {
    const { errorCargaTrabajos, refreshData } = useData();
    const [reintentando, setReintentando] = useState(false);
    if (!errorCargaTrabajos) return null;

    const reintentar = async () => {
        setReintentando(true);
        try { await refreshData(); } finally { setReintentando(false); }
    };

    return (
        <div
            role="alert"
            style={{
                margin: '12px clamp(16px,2.4vw,32px) 0', padding: '12px 16px', borderRadius: 12,
                background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, color: C.dangerText,
                display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
            }}
        >
            <div style={{ flex: 1, minWidth: 220 }}>
                <p style={{ margin: 0, fontSize: 13.5, fontWeight: 800 }}>No se pudieron cargar las órdenes</p>
                <p style={{ margin: '2px 0 0', fontSize: 12.5, color: C.ink }}>
                    Lo que ves puede estar incompleto o vacío. Revisá la conexión a internet y tocá Reintentar.
                </p>
                <p style={{ margin: '2px 0 0', fontSize: 11.5, color: C.muted }}>Detalle: {errorCargaTrabajos}</p>
            </div>
            <button
                type="button"
                onClick={reintentar}
                disabled={reintentando}
                style={{ padding: '9px 16px', background: C.danger, color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
            >
                {reintentando ? 'Reintentando…' : 'Reintentar'}
            </button>
        </div>
    );
};

export default AvisoCargaFallida;

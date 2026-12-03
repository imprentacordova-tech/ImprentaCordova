import React, { useEffect, useRef, useState } from 'react';
import { C } from '../panelTheme';
import { type Aviso, type Confirmacion, cerrarAviso, responderConfirmacion, suscribirAvisos, suscribirConfirmacion } from '../../services/avisos';

const ESTILO: Record<Aviso['tipo'], { bg: string; border: string; color: string; icono: string; titulo: string }> = {
    exito: { bg: C.successBg, border: C.successBorder, color: C.successStrong, icono: '✓', titulo: 'Listo' },
    error: { bg: C.dangerBg, border: C.dangerBorder, color: C.dangerText, icono: '!', titulo: 'Atención' },
    info: { bg: C.chipBlue, border: C.borderStrong, color: C.royal, icono: 'i', titulo: 'Aviso' },
};

/** Ventana propia de "¿seguro?" (reemplaza a window.confirm). Esc cancela, Enter acepta. */
const VentanaConfirmar: React.FC<{ c: Confirmacion }> = ({ c }) => {
    const aceptarRef = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        aceptarRef.current?.focus();
        const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') responderConfirmacion(false); };
        window.addEventListener('keydown', tecla);
        return () => window.removeEventListener('keydown', tecla);
    }, [c]);
    const colorAceptar = c.peligro ? C.danger : C.royal;
    return (
        <div
            onClick={() => responderConfirmacion(false)}
            style={{ position: 'fixed', inset: 0, zIndex: 10001, background: C.scrim, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-label="Confirmar"
                onClick={e => e.stopPropagation()}
                style={{ background: C.surface, borderRadius: 16, padding: '22px 22px 18px', width: 'min(420px, 100%)', boxShadow: '0 24px 60px rgba(10,17,64,.28)', fontFamily: 'inherit' }}
            >
                <p style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: '.2em', textTransform: 'uppercase', color: c.peligro ? C.dangerText : C.faint }}>Confirmar</p>
                <p style={{ margin: '8px 0 20px', fontSize: 15, color: C.ink, lineHeight: 1.45, whiteSpace: 'pre-line' }}>{c.texto}</p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                    <button type="button" onClick={() => responderConfirmacion(false)}
                        style={{ padding: '10px 16px', background: '#fff', color: C.body, border: `1px solid ${C.borderStrong}`, borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                        Cancelar
                    </button>
                    <button type="button" ref={aceptarRef} onClick={() => responderConfirmacion(true)}
                        style={{ padding: '10px 16px', background: colorAceptar, color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                        {c.textoAceptar}
                    </button>
                </div>
            </div>
        </div>
    );
};

/** Dibuja los avisos y confirmaciones de `services/avisos`. Se monta una sola vez en App. */
export const Avisos: React.FC = () => {
    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null);
    useEffect(() => suscribirAvisos(setAvisos), []);
    useEffect(() => suscribirConfirmacion(setConfirmacion), []);
    if (avisos.length === 0 && !confirmacion) return null;

    return (
        <>
        {confirmacion && <VentanaConfirmar c={confirmacion} />}
        {avisos.length > 0 && (
        <div
            aria-live="polite"
            style={{
                position: 'fixed', right: 16, bottom: 16, zIndex: 10000,
                display: 'flex', flexDirection: 'column', gap: 10,
                width: 'min(380px, calc(100vw - 32px))', pointerEvents: 'none',
            }}
        >
            {avisos.map(a => {
                const e = ESTILO[a.tipo];
                return (
                    <div
                        key={a.id}
                        role={a.tipo === 'error' ? 'alert' : 'status'}
                        style={{
                            pointerEvents: 'auto', display: 'flex', gap: 12, alignItems: 'flex-start',
                            background: e.bg, border: `1px solid ${e.border}`, borderRadius: 12,
                            padding: '12px 14px', boxShadow: '0 10px 30px rgba(10,17,64,.14)',
                            fontFamily: 'inherit', animation: 'pi-rise .25s ease-out both',
                        }}
                    >
                        <span aria-hidden="true" style={{
                            width: 22, height: 22, borderRadius: 99, flexShrink: 0, display: 'inline-flex',
                            alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800,
                            background: e.color, color: '#fff',
                        }}>{e.icono}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ margin: 0, fontSize: 12, fontWeight: 800, color: e.color }}>{e.titulo}</p>
                            <p style={{ margin: '2px 0 0', fontSize: 13.5, color: C.ink, lineHeight: 1.4, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{a.texto}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => cerrarAviso(a.id)}
                            aria-label="Cerrar aviso"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.muted, fontSize: 18, lineHeight: 1, padding: 2 }}
                        >×</button>
                    </div>
                );
            })}
        </div>
        )}
        </>
    );
};

export default Avisos;

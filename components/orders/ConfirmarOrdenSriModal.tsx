import React, { useMemo, useState } from 'react';
import type { Cliente, Trabajo, User } from '../../types';
import { useTrabajos } from '../../contexts/TrabajosContext';
import { useClientes } from '../../contexts/ClientesContext';
import { logActivity } from '../../services/activityLogService';
import { opcionesActividad, validarConfirmacion, saldoCon, telefonosConPrincipal, normalizarCelular } from '../../services/confirmacionSri';
import { formatCurrency, mensajeDeError } from '../../utils';
import { C, S, MONO, DISPLAY } from '../panelTheme';

/**
 * La extensión terminó la solicitud en el SRI y creó la orden. Acá el operador solo
 * confirma lo que el SRI no sabe: cuánto abonó, si el celular es el mismo y la actividad.
 */
export const ConfirmarOrdenSriModal: React.FC<{
    trabajo: Trabajo;
    cliente: Cliente | null;
    currentUser: User;
    onClose: () => void;
    onConfirmada: (t: Trabajo) => void;
}> = ({ trabajo, cliente, currentUser, onClose, onConfirmada }) => {
    const { confirmarOrdenSri } = useTrabajos();
    const { updateCliente } = useClientes();
    const actividades = useMemo(() => opcionesActividad(cliente, trabajo.actividadSeleccionada), [cliente, trabajo.actividadSeleccionada]);
    const celularActual = (cliente?.telefono || []).find(t => normalizarCelular(t)) || '';

    const [abono, setAbono] = useState<string>(trabajo.abono ? String(trabajo.abono) : '');
    const [mismoCelular, setMismoCelular] = useState<boolean>(Boolean(celularActual));
    const [celular, setCelular] = useState<string>('');
    const [actividad, setActividad] = useState<string>(actividades[0]);
    const [error, setError] = useState<string | null>(null);
    const [guardando, setGuardando] = useState(false);

    const abonoNum = abono.trim() === '' ? 0 : Number(abono.replace(',', '.'));
    const celularFinal = mismoCelular ? celularActual : celular;

    const confirmar = async (e: React.FormEvent) => {
        e.preventDefault();
        const err = validarConfirmacion({ abono: abonoNum, celular: celularFinal, actividad }, trabajo.total || 0);
        if (err) { setError(err); return; }
        setGuardando(true);
        setError(null);
        try {
            const t = await confirmarOrdenSri(trabajo.id, { abono: abonoNum, actividad }, currentUser.nombre);
            if (cliente && !mismoCelular && celular) {
                await updateCliente(cliente.id, { telefono: telefonosConPrincipal(cliente.telefono, celular) });
            }
            logActivity(currentUser.nombre, currentUser.rol || 'Operador', 'ORDEN_SRI_CONFIRMADA',
                `Orden #${trabajo.orden}: abono ${formatCurrency(abonoNum)}, actividad ${actividad}`, 'Ordenes').catch(() => {});
            onConfirmada(t);
        } catch (err2) {
            setError(`No se pudo guardar: ${mensajeDeError(err2) || 'error de conexión'}.`);
            setGuardando(false);
        }
    };

    const fila = (l: string, v: React.ReactNode) => (
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13 }}>
            <span style={{ color: C.muted }}>{l}</span><span style={{ color: C.ink, fontWeight: 600, textAlign: 'right' }}>{v}</span>
        </div>
    );

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,17,64,.45)', backdropFilter: 'blur(2px)' }} />
            <form onSubmit={confirmar} role="dialog" aria-modal="true" aria-labelledby="titulo-confirmar-sri"
                style={{ position: 'relative', width: '100%', maxWidth: 460, maxHeight: '92vh', overflowY: 'auto', ...S.card }}>
                <div style={{ padding: '18px 22px', borderBottom: `1px solid ${C.divider}`, background: C.surfaceAlt }}>
                    <p style={{ ...S.eyebrow, margin: 0 }}>Solicitud enviada al SRI</p>
                    <h2 id="titulo-confirmar-sri" style={{ ...S.h2, fontSize: 18, margin: '4px 0 0' }}>Confirmá la orden #{String(trabajo.orden).padStart(4, '0')}</h2>
                </div>

                <div style={{ padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 6, borderBottom: `1px solid ${C.divider}` }}>
                    {fila('Cliente', cliente?.nombre || trabajo.titular)}
                    {fila('RUC', <span style={{ fontFamily: MONO }}>{cliente?.ruc || cliente?.cedula || '—'}</span>)}
                    {fila('Documento', `${trabajo.tipo} · ${(trabajo.subtipo || '').split('|')[0]}`)}
                    {trabajo.numeracion && fila('Numeración', <span style={{ fontFamily: MONO }}>{trabajo.numeracion}</span>)}
                    {fila('Total', <span style={{ fontFamily: DISPLAY, fontSize: 16 }}>{formatCurrency(trabajo.total)}</span>)}
                </div>

                <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <label style={{ display: 'block' }}>
                        <span style={S.fieldLabel}>Abono recibido</span>
                        <input autoFocus inputMode="decimal" value={abono} onChange={e => setAbono(e.target.value)} placeholder="0.00"
                            style={{ ...S.input, fontFamily: MONO, fontSize: 16 }} />
                        <span style={{ display: 'block', fontSize: 12, color: C.muted, marginTop: 6 }}>
                            Saldo a cobrar al retirar: <b style={{ color: C.ink }}>{formatCurrency(saldoCon(trabajo, Number.isFinite(abonoNum) ? abonoNum : 0))}</b>
                        </span>
                    </label>

                    <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
                        <legend style={S.fieldLabel}>Celular del cliente</legend>
                        {celularActual ? (
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                <button type="button" onClick={() => setMismoCelular(true)} aria-pressed={mismoCelular}
                                    style={{ ...S.softBtn, minHeight: 44, ...(mismoCelular ? { background: C.chipBlue, color: C.royal, borderColor: C.royal } : {}) }}>
                                    Es el mismo: <span style={{ fontFamily: MONO, marginLeft: 6 }}>{celularActual}</span>
                                </button>
                                <button type="button" onClick={() => setMismoCelular(false)} aria-pressed={!mismoCelular}
                                    style={{ ...S.softBtn, minHeight: 44, ...(!mismoCelular ? { background: C.chipBlue, color: C.royal, borderColor: C.royal } : {}) }}>
                                    Cambió
                                </button>
                            </div>
                        ) : (
                            <span style={{ display: 'block', fontSize: 12, color: C.muted, marginBottom: 6 }}>Este cliente no tiene celular cargado.</span>
                        )}
                        {!mismoCelular && (
                            <input type="tel" inputMode="tel" value={celular} onChange={e => setCelular(e.target.value)} placeholder="09XXXXXXXX"
                                aria-label="Celular nuevo" style={{ ...S.input, fontFamily: MONO, marginTop: 8 }} />
                        )}
                    </fieldset>

                    <label style={{ display: 'block' }}>
                        <span style={S.fieldLabel}>Actividad económica (va impresa en el documento)</span>
                        <select value={actividad} onChange={e => setActividad(e.target.value)} style={{ ...S.input, cursor: 'pointer' }}>
                            {actividades.map(a => <option key={a} value={a}>{a}</option>)}
                        </select>
                    </label>

                    {error && <p role="alert" style={{ margin: 0, padding: '10px 12px', borderRadius: 10, fontSize: 13, background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FBD5D5' }}>{error}</p>}

                    <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                        <button type="button" onClick={onClose} style={{ ...S.softBtn, minHeight: 44 }}>Más tarde</button>
                        <button type="submit" disabled={guardando} style={{ ...S.primaryBtn, minHeight: 44, opacity: guardando ? 0.6 : 1 }}>
                            {guardando ? 'Guardando…' : 'Confirmar orden'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

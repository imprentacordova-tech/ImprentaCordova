import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { User } from '../types';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { logActivity } from '../services/activityLogService';
import { usuariosService, problemasUsuario, usuariosBloqueados, validarFormulario, UsuarioPanel, UsuarioAGuardar } from '../services/usuariosService';
import { formatDate } from '../utils';
import { SEO } from '../components/SEO';
import { C, S, MONO, DISPLAY, PANEL_KEYFRAMES } from '../components/panelTheme';
import { avisar } from '../services/avisos';

const ROL_STYLE: Record<string, React.CSSProperties> = {
    Admin: { background: '#FFFBEB', color: '#7A5A00', border: '1px solid #F4E3A8' },
    'Diseñador': { background: '#F5F3FF', color: '#6D28D9', border: '1px solid #DDD3FE' },
    Operador: { background: C.chipBlue, color: C.royal, border: `1px solid ${C.borderStrong}` },
};

const AVISO_GRAVE: React.CSSProperties = { background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FBD5D5' };
const AVISO_LEVE: React.CSSProperties = { background: '#FFFBEB', color: '#7A5A00', border: '1px solid #F4E3A8' };

const NUEVO: UsuarioAGuardar = { nombre: '', email: '', rol: 'Operador', estado: 'Activo', requirePassword: true, password: '' };

const UserFormModal: React.FC<{
    user: UsuarioPanel | 'nuevo' | null;
    onClose: () => void;
    onSave: (u: UsuarioAGuardar, actual?: UsuarioPanel) => Promise<string | null>;
}> = ({ user, onClose, onSave }) => {
    const actual = user && user !== 'nuevo' ? user : undefined;
    const [f, setF] = useState<UsuarioAGuardar>(NUEVO);
    const [verClave, setVerClave] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [guardando, setGuardando] = useState(false);
    useEffect(() => {
        setError(null);
        setVerClave(false);
        setF(actual
            ? { id: actual.id, nombre: actual.nombre, email: actual.email, rol: actual.rol, estado: actual.estado, requirePassword: actual.requirePassword, password: '' }
            : NUEVO);
    }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
    if (!user) return null;
    const esAdmin = f.rol === 'Admin';
    const pideClave = esAdmin || f.requirePassword;

    const enviar = async (e: React.FormEvent) => {
        e.preventDefault();
        const datos = { ...f, requirePassword: pideClave };
        const err = validarFormulario(datos, actual);
        if (err) { setError(err); return; }
        setGuardando(true);
        const errServidor = await onSave(datos, actual);
        setGuardando(false);
        if (errServidor) setError(errServidor);
    };

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,17,64,.45)', backdropFilter: 'blur(2px)' }} onClick={onClose} />
            <form onSubmit={enviar} style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 440, ...S.card, overflow: 'hidden' }}>
                <div style={{ padding: '18px 22px', borderBottom: `1px solid ${C.divider}`, background: C.surfaceAlt }}>
                    <h2 style={{ ...S.h2, fontSize: 17 }}>{actual ? 'Editar usuario' : 'Nuevo usuario'}</h2>
                </div>
                <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <label style={{ display: 'block' }}><span style={S.fieldLabel}>Nombre (con este nombre inicia sesión)</span>
                        <input value={f.nombre} onChange={e => setF({ ...f, nombre: e.target.value })} required maxLength={80} style={S.input} /></label>
                    <label style={{ display: 'block' }}><span style={S.fieldLabel}>Correo electrónico</span>
                        <input type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} required style={S.input} /></label>
                    <label style={{ display: 'block' }}><span style={S.fieldLabel}>Rol</span>
                        <select value={f.rol} onChange={e => setF({ ...f, rol: e.target.value as User['rol'] })} style={{ ...S.input, cursor: 'pointer' }}>
                            <option value="Admin">Administrador</option>
                            <option value="Operador">Operador</option>
                            <option value="Diseñador">Diseñador</option>
                        </select></label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: C.body }}>
                        <input type="checkbox" checked={pideClave} disabled={esAdmin} onChange={e => setF({ ...f, requirePassword: e.target.checked })} style={{ cursor: esAdmin ? 'not-allowed' : 'pointer' }} />
                        {esAdmin ? 'Los administradores siempre entran con contraseña' : 'Requiere contraseña para iniciar sesión'}
                    </label>
                    {pideClave && (
                        <label style={{ display: 'block' }}>
                            <span style={S.fieldLabel}>{actual?.tieneClave ? 'Nueva contraseña' : 'Contraseña'}</span>
                            <span style={{ display: 'flex', gap: 8 }}>
                                <input type={verClave ? 'text' : 'password'} autoComplete="new-password" value={f.password || ''}
                                    placeholder={actual?.tieneClave ? 'Dejala vacía para no cambiarla' : 'Mínimo 6 caracteres'}
                                    onChange={e => setF({ ...f, password: e.target.value })} style={{ ...S.input, fontFamily: MONO, flex: 1 }} />
                                <button type="button" onClick={() => setVerClave(v => !v)} style={{ ...S.softBtn, padding: '6px 12px', fontSize: 12, minHeight: 44 }}>
                                    {verClave ? 'Ocultar' : 'Ver'}
                                </button>
                            </span>
                        </label>
                    )}
                    {error && (
                        <p role="alert" style={{ margin: 0, padding: '10px 12px', borderRadius: 10, fontSize: 13, ...AVISO_GRAVE }}>{error}</p>
                    )}
                    <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                        <button type="button" onClick={onClose} style={S.softBtn}>Cancelar</button>
                        <button type="submit" disabled={guardando} style={{ ...S.primaryBtn, opacity: guardando ? 0.6 : 1 }}>{guardando ? 'Guardando…' : 'Guardar'}</button>
                    </div>
                </div>
            </form>
        </div>
    );
};

const GestionUsuariosPage: React.FC = () => {
    const auth = useAuth();
    const outletContext = useOutletContext<{ currentUser?: User }>() || {};
    const currentUser = outletContext.currentUser || auth.user;
    const [users, setUsers] = useState<UsuarioPanel[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorCarga, setErrorCarga] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingUser, setEditingUser] = useState<UsuarioPanel | 'nuevo' | null>(null);
    const viaServidor = usuariosService.viaServidor();

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            setUsers(await usuariosService.listar());
            setErrorCarga(null);
        } catch (err) {
            setErrorCarga(err instanceof Error ? err.message : 'No se pudieron cargar los usuarios.');
        }
        setLoading(false);
    }, []);
    useEffect(() => { fetchUsers(); }, [fetchUsers]);

    const filtered = useMemo(() => {
        const q = searchTerm.toLowerCase();
        return users.filter(u => u.nombre.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }, [users, searchTerm]);
    const bloqueados = useMemo(() => usuariosBloqueados(users), [users]);

    const handleSave = async (u: UsuarioAGuardar): Promise<string | null> => {
        try {
            await usuariosService.guardar(u);
        } catch (err) {
            return err instanceof Error ? err.message : 'No se pudo guardar.';
        }
        // Con sesión del servidor el propio backend registra la actividad.
        if (!viaServidor && currentUser) {
            logActivity(currentUser.nombre, currentUser.rol, u.id ? 'USUARIO_MODIFICADO' : 'USUARIO_CREADO', `${u.id ? 'Modificó a' : 'Creó usuario:'} ${u.nombre}`, 'Seguridad');
        }
        setEditingUser(null);
        await fetchUsers();
        return null;
    };

    const toggleEstado = async (u: UsuarioPanel) => {
        const nuevo = u.estado === 'Activo' ? 'Inactivo' : 'Activo';
        try {
            await usuariosService.cambiarEstado(u, nuevo);
        } catch (err) {
            avisar.error(err instanceof Error ? err.message : 'No se pudo cambiar el estado.');
            return;
        }
        if (!viaServidor && currentUser) {
            logActivity(currentUser.nombre, currentUser.rol, 'USUARIO_MODIFICADO', `${nuevo === 'Activo' ? 'Activó' : 'Desactivó'} a ${u.nombre}`, 'Seguridad');
        }
        fetchUsers();
    };

    return (
        <div style={S.page}>
            <style>{PANEL_KEYFRAMES}</style>
            <SEO title="Gestión de Usuarios · Imprenta Córdova" />
            <div style={S.wrap}>

                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
                    <div>
                        <p style={S.eyebrow}>Sistema</p>
                        <h1 style={S.h1}>Gestión de Usuarios</h1>
                        <p style={{ margin: '6px 0 0', fontSize: 12.5, color: C.muted }}>
                            {viaServidor
                                ? 'Contraseñas protegidas: se guardan cifradas en el servidor y nadie puede verlas.'
                                : 'Modo de respaldo (sin login del servidor): las contraseñas nuevas se guardan cifradas.'}
                        </p>
                    </div>
                    <button style={S.primaryBtn} onClick={() => setEditingUser('nuevo')}>Crear usuario</button>
                </div>

                {!loading && bloqueados.length > 0 && (
                    <div role="status" style={{ ...S.card, borderRadius: 14, padding: '14px 18px', ...AVISO_GRAVE }}>
                        <strong style={{ fontSize: 13.5 }}>
                            {bloqueados.length === 1 ? '1 usuario activo no podrá entrar' : `${bloqueados.length} usuarios activos no podrán entrar`} con el login del servidor:
                        </strong>
                        <span style={{ display: 'block', fontSize: 13, marginTop: 4 }}>
                            {bloqueados.map(u => u.nombre).join(', ')}. Abrí cada uno con «Editar» y corregí lo que dice en rojo.
                        </span>
                    </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,150px),1fr))', gap: 14 }}>
                    {[
                        { l: 'Total de usuarios', v: users.length, c: C.ink },
                        { l: 'Activos', v: users.filter(u => u.estado === 'Activo').length, c: C.successDot },
                        { l: 'Inactivos', v: users.filter(u => u.estado === 'Inactivo').length, c: C.danger },
                    ].map(k => (
                        <div key={k.l} style={{ ...S.card, borderRadius: 14, padding: '17px 19px' }}>
                            <div style={S.colHead}>{k.l}</div>
                            <div style={{ fontFamily: DISPLAY, fontSize: 28, fontWeight: 600, letterSpacing: '-.04em', color: k.c, marginTop: 8, lineHeight: 1 }}>{k.v}</div>
                        </div>
                    ))}
                </div>

                <div style={{ ...S.card, borderRadius: 14, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 9 }}>
                    <span style={{ color: C.faint, fontSize: 13 }}>⌕</span>
                    <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Buscar usuario o correo…" aria-label="Buscar usuario o correo"
                        style={{ flex: 1, minWidth: 0, background: 'transparent', border: 'none', outline: 'none', fontSize: 13.5, color: C.ink, fontFamily: 'inherit' }} />
                </div>

                <div style={{ ...S.card, overflow: 'hidden' }}>
                    {loading ? (
                        <div style={{ padding: 48, textAlign: 'center', color: C.faint, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.2em' }}>Cargando usuarios…</div>
                    ) : errorCarga ? (
                        <div style={{ padding: 32, textAlign: 'center', fontSize: 13 }}>
                            <p style={{ margin: '0 0 12px', color: '#B91C1C' }}>{errorCarga}</p>
                            <button style={S.softBtn} onClick={fetchUsers}>Reintentar</button>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding: 48, textAlign: 'center', color: C.muted, fontSize: 13 }}>Sin coincidencias.</div>
                    ) : filtered.map(u => {
                        const problemas = problemasUsuario(u, users);
                        return (
                            <div key={u.id} style={{ padding: '15px 20px', borderBottom: `1px solid ${C.rowLine}`, display: 'grid', gridTemplateColumns: 'auto 1.3fr 1.4fr auto auto auto', gap: 14, alignItems: 'center' }}>
                                <span style={{ width: 36, height: 36, borderRadius: 10, background: C.chipBlue, border: `1px solid ${C.borderStrong}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11.5, fontWeight: 800, color: C.royal }}>
                                    {u.nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                </span>
                                <span style={{ minWidth: 0 }}>
                                    <span style={{ display: 'block', fontSize: 14, fontWeight: 600, color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.nombre}</span>
                                    {problemas.filter(p => p.codigo !== 'INACTIVO').map(p => (
                                        <span key={p.codigo} style={{ display: 'inline-block', marginTop: 5, marginRight: 6, padding: '3px 8px', borderRadius: 8, fontSize: 11, fontWeight: 600, ...(p.bloquea ? AVISO_GRAVE : AVISO_LEVE) }}>{p.texto}</span>
                                    ))}
                                </span>
                                <span style={{ fontSize: 12.5, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.email}</span>
                                <span><span style={{ padding: '4px 10px', borderRadius: 99, fontSize: 10.5, fontWeight: 800, letterSpacing: '.14em', textTransform: 'uppercase', ...(ROL_STYLE[u.rol] || ROL_STYLE.Operador) }}>{u.rol}</span></span>
                                <span style={{ fontSize: 12, color: C.faint, textAlign: 'right' }}>{u.ultimoAcceso ? formatDate(u.ultimoAcceso) : '—'}</span>
                                <span style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                                    <button style={{ ...S.softBtn, padding: '6px 10px', fontSize: 11.5, ...(u.estado === 'Activo' ? { background: '#F2F7F2', color: C.success } : { background: '#FEF2F2', color: '#B91C1C' }) }}
                                        title={u.estado === 'Activo' ? 'Desactivar' : 'Activar'} onClick={() => toggleEstado(u)}>{u.estado}</button>
                                    <button style={{ ...S.softBtn, padding: '6px 10px', fontSize: 11.5 }} onClick={() => setEditingUser(u)}>Editar</button>
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            <UserFormModal user={editingUser} onClose={() => setEditingUser(null)} onSave={handleSave} />
        </div>
    );
};

export default GestionUsuariosPage;

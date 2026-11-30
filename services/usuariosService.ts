/**
 * Gestión de usuarios del panel.
 *
 * Con sesión del servidor todo pasa por el backend (solo administradores): la lista
 * llega SIN contraseñas y las nuevas se guardan cifradas. Sin sesión (login de
 * respaldo, antes del corte) se usa Supabase directo como hasta ahora, pero la
 * contraseña también se guarda cifrada y nunca se guarda en memoria del navegador.
 */
import { supabase } from './supabase';
import { backendFetch, backendConfigurado } from './backendApi';
import { cifrarClave, esCifrada } from './claves';
import type { User } from '../types';

export interface UsuarioPanel {
    id: string;
    nombre: string;
    email: string;
    rol: User['rol'];
    estado: User['estado'];
    ultimoAcceso: string | null;
    requirePassword: boolean;
    tieneClave: boolean;
    claveCifrada: boolean;
}

export interface UsuarioAGuardar {
    id?: string;
    nombre: string;
    email: string;
    rol: User['rol'];
    estado: User['estado'];
    requirePassword: boolean;
    /** Vacío = no cambiar la contraseña. */
    password?: string;
}

export interface ProblemaUsuario {
    codigo: 'INACTIVO' | 'ADMIN_SIN_CLAVE' | 'SIN_CLAVE' | 'NOMBRE_REPETIDO' | 'CLAVE_SIN_CIFRAR';
    texto: string;
    /** true = este usuario NO podrá entrar cuando el login del servidor esté activo. */
    bloquea: boolean;
}

const normalizar = (s: string) => s.trim().toLowerCase();

/** Qué le impide (o le impedirá) entrar a este usuario con el login del servidor. */
export function problemasUsuario(u: UsuarioPanel, todos: UsuarioPanel[]): ProblemaUsuario[] {
    const p: ProblemaUsuario[] = [];
    if (u.estado !== 'Activo') p.push({ codigo: 'INACTIVO', texto: 'Desactivado: no puede entrar.', bloquea: false });
    const repetido = todos.some(o => o.id !== u.id && normalizar(o.nombre) === normalizar(u.nombre));
    if (repetido) p.push({ codigo: 'NOMBRE_REPETIDO', texto: 'Hay otro usuario con este nombre: el login no sabrá cuál es.', bloquea: true });
    if (u.rol === 'Admin' && (!u.requirePassword || !u.tieneClave)) {
        p.push({ codigo: 'ADMIN_SIN_CLAVE', texto: 'Administrador sin contraseña: no podrá entrar.', bloquea: true });
    } else if (u.requirePassword && !u.tieneClave) {
        p.push({ codigo: 'SIN_CLAVE', texto: 'Pide contraseña pero no tiene ninguna cargada.', bloquea: true });
    }
    if (u.tieneClave && !u.claveCifrada) {
        p.push({ codigo: 'CLAVE_SIN_CIFRAR', texto: 'Contraseña guardada sin cifrar: se cifra al entrar o al guardarla de nuevo.', bloquea: false });
    }
    return p;
}

/** Usuarios activos que quedarían afuera al activar el login del servidor. */
export const usuariosBloqueados = (todos: UsuarioPanel[]): UsuarioPanel[] =>
    todos.filter(u => u.estado === 'Activo' && problemasUsuario(u, todos).some(x => x.bloquea));

/** Validación antes de enviar (el servidor valida lo mismo). Devuelve el error o null. */
export function validarFormulario(u: UsuarioAGuardar, actual?: UsuarioPanel): string | null {
    if (!u.nombre.trim()) return 'Escribí el nombre.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u.email.trim())) return 'El correo no es válido.';
    const pass = u.password || '';
    if (pass && (pass.length < 6 || pass.length > 72)) return 'La contraseña debe tener entre 6 y 72 caracteres.';
    const tendraClave = Boolean(pass) || Boolean(actual?.tieneClave);
    if (u.rol === 'Admin' && (!u.requirePassword || !tendraClave)) return 'Un administrador tiene que entrar con contraseña.';
    if (u.requirePassword && !tendraClave) return 'Escribí una contraseña para este usuario.';
    return null;
}

interface FilaServidor {
    id: string; nombre: string; email: string; rol: User['rol']; estado: User['estado'];
    ultimo_acceso: string | null; require_password: boolean; tiene_clave: boolean; clave_cifrada: boolean;
}

const desdeServidor = (f: FilaServidor): UsuarioPanel => ({
    id: f.id, nombre: f.nombre, email: f.email || '', rol: f.rol, estado: f.estado,
    ultimoAcceso: f.ultimo_acceso, requirePassword: Boolean(f.require_password),
    tieneClave: Boolean(f.tiene_clave), claveCifrada: Boolean(f.clave_cifrada),
});

/* eslint-disable @typescript-eslint/no-explicit-any */
const desdeSupabase = (u: any): UsuarioPanel => ({
    id: u.id, nombre: u.nombre, email: u.email || '', rol: u.rol, estado: u.estado,
    ultimoAcceso: u.ultimo_acceso || null, requirePassword: Boolean(u.require_password),
    tieneClave: Boolean(u.password), claveCifrada: esCifrada(u.password),
});
/* eslint-enable @typescript-eslint/no-explicit-any */

export const usuariosService = {
    /** ¿La gestión pasa por el servidor (con contraseñas protegidas)? */
    viaServidor: (): boolean => backendConfigurado(),

    async listar(): Promise<UsuarioPanel[]> {
        if (backendConfigurado()) {
            const r = await backendFetch<{ usuarios: FilaServidor[] }>('/api/v1/usuarios', null, { metodo: 'GET', etiqueta: 'Usuarios' });
            return (r.usuarios || []).map(desdeServidor);
        }
        const { data, error } = await supabase.from('users').select('*').order('nombre', { ascending: true });
        if (error) throw new Error('No se pudieron cargar los usuarios.');
        return (data || []).map(desdeSupabase);
    },

    async guardar(u: UsuarioAGuardar): Promise<void> {
        const cuerpo = {
            id: u.id, nombre: u.nombre.trim(), email: u.email.trim().toLowerCase(), rol: u.rol, estado: u.estado,
            require_password: u.requirePassword, password: u.password || '',
        };
        if (backendConfigurado()) {
            await backendFetch('/api/v1/usuarios/guardar', cuerpo, { etiqueta: 'Usuarios' });
            return;
        }
        const { id, password, ...resto } = cuerpo;
        const fila: Record<string, unknown> = { ...resto };
        if (password) fila.password = await cifrarClave(password);
        const { error } = id
            ? await supabase.from('users').update(fila).eq('id', id)
            : await supabase.from('users').insert([fila]);
        if (error) throw new Error(error.code === '23505' ? 'Ese correo ya lo usa otro usuario.' : 'No se pudo guardar el usuario.');
    },

    cambiarEstado(u: UsuarioPanel, estado: User['estado']): Promise<void> {
        return usuariosService.guardar({
            id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, estado, requirePassword: u.requirePassword,
        });
    },
};

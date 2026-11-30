/**
 * Claves del SRI de los clientes (bóveda). Con sesión del servidor se leen y guardan
 * por el backend (la tabla deja de estar abierta a la clave pública después del corte).
 * Sin sesión (login de respaldo) se usa Supabase directo como antes.
 */
import { supabase } from './supabase';
import { backendFetch, backendConfigurado } from './backendApi';
import type { SriCredential } from '../types';

interface FilaBase { ruc: string; password?: string | null; origen?: string | null; updated_at?: string | null }

const aPanel = (f: FilaBase): SriCredential => ({ ruc: f.ruc, password: f.password || '', origen: f.origen || '', updatedAt: f.updated_at || undefined });

/** Columnas reales de la tabla (antes se mandaba `updatedAt` y Supabase rechazaba el guardado). */
const aFila = (c: SriCredential) => ({
    ruc: String(c.ruc || '').replace(/\D/g, ''),
    password: (c.password || '').trim(),
    origen: c.origen || null,
    updated_at: new Date().toISOString(),
});

export const sriClavesService = {
    async listar(): Promise<SriCredential[]> {
        if (backendConfigurado()) {
            const r = await backendFetch<{ claves: SriCredential[] }>('/api/v1/sri-claves', null, { metodo: 'GET', etiqueta: 'Claves SRI' });
            return r.claves || [];
        }
        const { data, error } = await supabase.from('sri_credentials').select('*').order('ruc');
        if (error) throw new Error('No se pudieron cargar las claves del SRI.');
        return (data || []).map(aPanel);
    },

    async guardar(c: SriCredential): Promise<void> {
        if (backendConfigurado()) {
            await backendFetch('/api/v1/sri-claves/guardar', { ruc: c.ruc, password: c.password, origen: c.origen }, { etiqueta: 'Claves SRI' });
            return;
        }
        const { error } = await supabase.from('sri_credentials').upsert(aFila(c));
        if (error) throw new Error('No se pudo guardar la clave del SRI.');
    },

    async importar(lista: SriCredential[]): Promise<{ guardadas: number; descartadas: number }> {
        if (backendConfigurado()) {
            return backendFetch('/api/v1/sri-claves/importar', { claves: lista.map(c => ({ ruc: c.ruc, password: c.password, origen: c.origen })) }, { etiqueta: 'Claves SRI', timeoutMs: 60000 });
        }
        const filas = lista.map(aFila).filter(f => (f.ruc.length === 10 || f.ruc.length === 13) && f.password);
        const { error } = await supabase.from('sri_credentials').upsert(filas);
        if (error) throw new Error('No se pudieron importar las claves del SRI.');
        return { guardadas: filas.length, descartadas: lista.length - filas.length };
    },

    async borrar(ruc: string): Promise<void> {
        if (backendConfigurado()) {
            await backendFetch('/api/v1/sri-claves/borrar', { ruc }, { etiqueta: 'Claves SRI' });
            return;
        }
        const { error } = await supabase.from('sri_credentials').delete().eq('ruc', ruc);
        if (error) throw new Error('No se pudo quitar la clave del SRI.');
    },
};

/**
 * Confirmación de una orden creada por la extensión al terminar la solicitud en el SRI.
 * La extensión abre `/#/trabajos/<id>?confirmar=sri` y el operador solo revisa tres
 * datos: abono, celular del cliente y actividad económica.
 */
import type { Cliente, Trabajo } from '../types';

export const ACTIVIDAD_GENERAL = 'COMERCIO / SERVICIOS GENERAL';

/** Actividades para elegir: las del cliente (separadas por «|»), la actual y la general, sin repetir. */
export function opcionesActividad(cliente: Pick<Cliente, 'actividades'> | null | undefined, actual?: string | null): string[] {
    const lista = String(cliente?.actividades || '')
        .split('|')
        .map(a => a.trim().toUpperCase())
        .filter(Boolean);
    const todas = [...(actual ? [actual.trim().toUpperCase()] : []), ...lista, ACTIVIDAD_GENERAL];
    return [...new Set(todas)];
}

/** Celular de Ecuador: 09XXXXXXXX (acepta +593 / espacios / guiones). Devuelve null si no sirve. */
export function normalizarCelular(v: string): string | null {
    let d = String(v || '').replace(/\D/g, '');
    if (d.startsWith('593')) d = '0' + d.slice(3);
    return /^09\d{8}$/.test(d) ? d : null;
}

export interface DatosConfirmacion { abono: number; celular: string; actividad: string }

/** Devuelve el error para mostrar, o null si se puede guardar. */
export function validarConfirmacion(d: DatosConfirmacion, total: number): string | null {
    if (!Number.isFinite(d.abono) || d.abono < 0) return 'El abono no puede ser negativo.';
    if (d.abono > total) return `El abono no puede pasar el total ($${total.toFixed(2)}).`;
    if (d.celular && !normalizarCelular(d.celular)) return 'El celular debe tener 10 dígitos y empezar con 09.';
    if (!d.actividad.trim()) return 'Elegí la actividad económica.';
    return null;
}

/** Saldo que queda después del abono (redondeado a centavos). */
export const saldoCon = (t: Pick<Trabajo, 'total'>, abono: number): number =>
    Math.round(Math.max((t.total || 0) - abono, 0) * 100) / 100;

/** Teléfonos del cliente con el celular confirmado primero (sin duplicar). */
export function telefonosConPrincipal(actuales: string[] | undefined, celular: string): string[] {
    const n = normalizarCelular(celular);
    if (!n) return actuales || [];
    return [n, ...(actuales || []).filter(t => normalizarCelular(t) !== n)];
}

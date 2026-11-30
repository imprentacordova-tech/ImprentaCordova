/**
 * Qué pantallas del panel puede abrir cada rol. Antes el menú solo OCULTABA los ítems:
 * escribiendo la dirección cualquiera entraba a Usuarios o Finanzas. Ahora las rutas
 * se protegen con esto (App.tsx) y el menú se arma con lo mismo (Layout.tsx).
 */

/** Solo administradores: dinero del negocio, usuarios, auditoría y configuración. */
const SOLO_ADMIN = ['/usuarios', '/registro', '/configuracion', '/finanzas'];

/** Diseñador: además no cobra ni factura. */
const NO_DISENADOR = ['/cuentas', '/facturacion'];

const esAdmin = (rol?: string | null): boolean => ['admin', 'root'].includes(String(rol || '').toLowerCase());

/** `/trabajos/123?x=1` → `/trabajos` */
export const rutaBase = (ruta: string): string => {
    const limpia = (ruta || '/').split(/[?#]/)[0];
    const primera = limpia.split('/').filter(Boolean)[0];
    return primera ? `/${primera}` : '/';
};

export function puedeVer(rol: string | null | undefined, ruta: string): boolean {
    if (!rol) return false;
    if (esAdmin(rol)) return true;
    const base = rutaBase(ruta);
    if (SOLO_ADMIN.includes(base)) return false;
    if (rol === 'Diseñador' && NO_DISENADOR.includes(base)) return false;
    return true;
}

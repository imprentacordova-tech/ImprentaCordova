/**
 * Precios del cotizador público ← catálogo real del panel
 * =======================================================
 *
 * Cada producto del cotizador de la portada está «anclado» a un producto del
 * catálogo (Productos, en el panel). Los precios del cotizador se mueven en la
 * MISMA PROPORCIÓN que el precio de su ancla:
 *
 *   si el «Talonario 1 Block» pasa de $13 a $15,60 (+20 %), las facturas,
 *   notas de venta y recibos del cotizador suben también un 20 %.
 *
 * Así, mientras nadie cambie precios, la web muestra exactamente lo mismo que
 * hoy; y cuando el dueño cambia un precio en el panel, la web lo sigue sola.
 *
 * Protecciones: si el producto ancla no existe, está inactivo, tiene precio 0
 * o el cambio es exagerado (menos de ×0,25 o más de ×4, casi seguro un error
 * de tipeo), se usan los precios de siempre.
 */
import type { Producto } from '../types';
import { MASTER_CATALOG } from './catalogData';

/** Producto del catálogo que manda sobre cada producto del cotizador. */
export const ANCLAS: Record<string, string> = {
    'facturas-sri': 'Talonario 1 Block (100 hojas)',
    'notas-venta': 'Talonario 1 Block (100 hojas)',
    'talonarios-recibos': 'Talonario 1 Block (100 hojas)',
    'tarjetas-presentacion': 'Tarjetas de Presentación x1000 (Couché 300g)',
    'sellos-automaticos': 'Sellos Automáticos (Serie Professional)',
    'gigantografia': 'Gigantografía / Lona Banner (m2)',
};

export const FACTOR_MINIMO = 0.25;
export const FACTOR_MAXIMO = 4;

const normalizar = (s: string) => s.trim().toLowerCase();

/** Precio con el que se armaron los números fijos del cotizador (el del catálogo maestro). */
export function precioDeReferencia(nombreAncla: string): number | null {
    const p = MASTER_CATALOG.find(x => x.nombre && normalizar(x.nombre) === normalizar(nombreAncla));
    return p && typeof p.precio === 'number' && p.precio > 0 ? p.precio : null;
}

/**
 * Cuánto hay que multiplicar los precios fijos del cotizador de un producto.
 * Devuelve 1 (sin cambios) ante cualquier dato dudoso.
 */
export function factorDePrecio(idCotizador: string, productos: Pick<Producto, 'nombre' | 'precio' | 'esActivo'>[]): number {
    const ancla = ANCLAS[idCotizador];
    if (!ancla) return 1;
    const referencia = precioDeReferencia(ancla);
    if (!referencia) return 1;
    const real = productos.find(p => p.nombre && normalizar(p.nombre) === normalizar(ancla) && p.esActivo !== false);
    const precio = Number(real?.precio);
    if (!real || !Number.isFinite(precio) || precio <= 0) return 1;
    const factor = precio / referencia;
    return factor >= FACTOR_MINIMO && factor <= FACTOR_MAXIMO ? factor : 1;
}

/** Aplica el factor a los dos precios del cotizador, redondeando a centavos (o milésimas en el precio por unidad). */
export function ajustarPrecios<T extends { basePrice: number; pricePerExtraUnit: number }>(item: T, factor: number): T {
    if (factor === 1) return item;
    return {
        ...item,
        basePrice: Math.round(item.basePrice * factor * 100) / 100,
        pricePerExtraUnit: Math.round(item.pricePerExtraUnit * factor * 1000) / 1000,
    };
}

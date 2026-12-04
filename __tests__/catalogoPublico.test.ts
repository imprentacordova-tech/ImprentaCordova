/**
 * Punto 8 — el cotizador público sigue los precios del catálogo real del panel.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ANCLAS, factorDePrecio, ajustarPrecios, precioDeReferencia } from '../services/catalogoPublico';

const raiz = join(__dirname, '..');
const talonario = 'Talonario 1 Block (100 hojas)';

describe('anclas del cotizador', () => {
    it('cada ancla existe en el catálogo maestro con precio', () => {
        for (const [id, nombre] of Object.entries(ANCLAS)) {
            expect(precioDeReferencia(nombre), id).toBeGreaterThan(0);
        }
    });
    it('cubre los 6 productos del cotizador', () => {
        const s = readFileSync(join(raiz, 'components/public/CotizadorRapido.tsx'), 'utf8');
        const ids = [...s.matchAll(/^\s{8}id: '([a-z-]+)',$/gm)].map(m => m[1]);
        expect(ids.sort()).toEqual(Object.keys(ANCLAS).sort());
    });
});

describe('factorDePrecio', () => {
    it('sin datos del catálogo, la web queda igual', () => {
        expect(factorDePrecio('facturas-sri', [])).toBe(1);
    });
    it('con el precio de siempre, la web queda igual', () => {
        expect(factorDePrecio('facturas-sri', [{ nombre: talonario, precio: 13, esActivo: true }])).toBe(1);
    });
    it('si el dueño sube el talonario un 20 %, el cotizador sube un 20 %', () => {
        expect(factorDePrecio('notas-venta', [{ nombre: talonario, precio: 15.6, esActivo: true }])).toBeCloseTo(1.2);
    });
    it('no le importan mayúsculas ni espacios en el nombre', () => {
        expect(factorDePrecio('facturas-sri', [{ nombre: `  ${talonario.toUpperCase()} `, precio: 26, esActivo: true }])).toBe(2);
    });
    it('ignora productos inactivos, sin precio o con un cambio absurdo (error de tipeo)', () => {
        expect(factorDePrecio('facturas-sri', [{ nombre: talonario, precio: 26, esActivo: false }])).toBe(1);
        expect(factorDePrecio('facturas-sri', [{ nombre: talonario, precio: 0, esActivo: true }])).toBe(1);
        expect(factorDePrecio('facturas-sri', [{ nombre: talonario, precio: 130, esActivo: true }])).toBe(1);
        expect(factorDePrecio('facturas-sri', [{ nombre: talonario, precio: 1.3, esActivo: true }])).toBe(1);
    });
    it('un producto sin ancla no cambia', () => {
        expect(factorDePrecio('no-existe', [{ nombre: talonario, precio: 26, esActivo: true }])).toBe(1);
    });
});

describe('ajustarPrecios', () => {
    it('multiplica y redondea', () => {
        expect(ajustarPrecios({ basePrice: 12, pricePerExtraUnit: 0.06 }, 1.2)).toEqual({ basePrice: 14.4, pricePerExtraUnit: 0.072 });
    });
    it('con factor 1 devuelve el mismo objeto', () => {
        const x = { basePrice: 12, pricePerExtraUnit: 0.06 };
        expect(ajustarPrecios(x, 1)).toBe(x);
    });
});

describe('candados', () => {
    it('el cotizador lee el catálogo real', () => {
        const s = readFileSync(join(raiz, 'components/public/CotizadorRapido.tsx'), 'utf8');
        expect(s).toMatch(/useProductos\(\)/);
        expect(s).toMatch(/factorDePrecio\(p\.id, productos\)/);
    });
    it('un visitante anónimo no siembra el catálogo', () => {
        const s = readFileSync(join(raiz, 'contexts/ProductosContext.tsx'), 'utf8');
        expect(s).toMatch(/data\.length === 0 && hayUsuario\.current/);
    });
});

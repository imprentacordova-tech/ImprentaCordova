/**
 * Día 6 — sitio público: datos en un solo lugar, URLs limpias, robots/sitemap, barra móvil.
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
    NEGOCIO, abiertoAhora, direccionCorta, enlaceMapa, enlaceWhatsApp, horarioTexto, mapaIncrustado,
} from '../services/negocio';

const raiz = join(__dirname, '..');
const leer = (f: string) => readFileSync(join(raiz, f), 'utf8');
const PUBLICAS = ['pages/VisualLanding.tsx', 'pages/Vitrina.tsx', 'pages/Tracking.tsx', 'components/SEO.tsx'];

describe('datos del negocio en un solo lugar', () => {
    it('arma textos y enlaces desde NEGOCIO', () => {
        expect(direccionCorta()).toBe(`${NEGOCIO.direccion.calle}, ${NEGOCIO.direccion.ciudad}, ${NEGOCIO.direccion.provincia}`);
        expect(horarioTexto()).toContain('Lun–Vie');
        expect(enlaceWhatsApp('Hola & chau')).toBe(`https://wa.me/${NEGOCIO.whatsapp}?text=Hola%20%26%20chau`);
        expect(enlaceWhatsApp()).toBe(`https://wa.me/${NEGOCIO.whatsapp}`);
        expect(enlaceMapa()).toContain(`${NEGOCIO.geo.lat},${NEGOCIO.geo.lng}`);
        expect(mapaIncrustado()).toContain('output=embed');
    });

    it('las páginas públicas no repiten teléfono, dirección ni horario a mano', () => {
        for (const f of PUBLICAS) {
            const s = leer(f);
            expect(s, f).not.toMatch(/593993083943|593 99 308 3943|Las Palmeras|Calle Colón|Lun–Vie 8:00/);
        }
    });

    it('los mensajes al cliente usan el mismo horario', () => {
        for (const f of ['pages/KDS.tsx', 'components/orders/OrderDrawer.tsx']) {
            expect(leer(f), f).not.toMatch(/Lunes a Viernes 08:30/);
            expect(leer(f), f).toMatch(/horarioTexto\(\)/);
        }
    });
});

describe('direcciones limpias (indexables por Google)', () => {
    it('App usa BrowserRouter y Vite rutas absolutas', () => {
        expect(leer('App.tsx')).toMatch(/<BrowserRouter>/);
        expect(leer('App.tsx')).not.toMatch(/HashRouter/);
        expect(leer('vite.config.ts')).toMatch(/base: '\/'/);
        expect(leer('vite.config.ts')).toMatch(/navigateFallbackDenylist/);
    });

    it('index.html traduce enlaces viejos "/#/..." (QR impresos, extensión)', () => {
        const html = leer('index.html');
        expect(html).toMatch(/indexOf\('#\/'\) === 0/);
        expect(html).toMatch(/history\.replaceState\(null, '', h\.slice\(1\)\)/);
    });

    it('el panel ya no arma enlaces con "/#/"', () => {
        for (const f of ['pages/NuevoPedido.tsx', 'pages/ReciboEpson.tsx', 'pages/OrdenProduccion.tsx', 'components/orders/OrderDrawer.tsx']) {
            expect(leer(f), f).not.toMatch(/\/#\//);
        }
    });

    it('cada página declara su propia URL canónica', () => {
        expect(leer('components/SEO.tsx')).toMatch(/useLocation\(\)/);
    });
});

describe('robots, sitemap, barra móvil y peso', () => {
    it('robots.txt bloquea el panel y apunta al sitemap', () => {
        const r = leer('public/robots.txt');
        expect(r).toMatch(/Disallow: \/dashboard/);
        expect(r).toMatch(/Disallow: \/trabajos/);
        expect(r).toMatch(/Sitemap: https:\/\/www\.imprentacordova\.net\/sitemap\.xml/);
    });

    it('sitemap.xml lista solo páginas públicas', () => {
        const x = leer('public/sitemap.xml');
        const urls = [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
        expect(urls).toEqual([
            'https://www.imprentacordova.net/',
            'https://www.imprentacordova.net/vitrina',
            'https://www.imprentacordova.net/solicitar',
            'https://www.imprentacordova.net/tracking',
        ]);
    });

    it('portada, catálogo y rastreo tienen la barra «Pedir en línea»', () => {
        for (const f of ['pages/VisualLanding.tsx', 'pages/Vitrina.tsx', 'pages/Tracking.tsx']) {
            expect(leer(f), f).toMatch(/<BarraMovilPedido/);
        }
        expect(leer('components/public/BarraMovilPedido.tsx')).toMatch(/to="\/solicitar"/);
    });

    it('las maquetas sin uso (~2 MB) ya no están', () => {
        for (const f of ['public/assets/sri-portfolio.png', 'public/assets/sri-mockup.png', 'public/assets/general-mockup.png']) {
            expect(existsSync(join(raiz, f)), f).toBe(false);
        }
    });
});

describe('abierto / cerrado según el horario único', () => {
    // Fechas en UTC: Ecuador = UTC-5.
    it('martes 10:00 en Ecuador → abierto', () => expect(abiertoAhora(new Date('2026-12-01T15:00:00Z'))).toBe(true));
    it('martes 18:30 en Ecuador → cerrado', () => expect(abiertoAhora(new Date('2026-12-01T23:30:00Z'))).toBe(false));
    it('sábado 13:59 abierto, 14:00 cerrado', () => {
        expect(abiertoAhora(new Date('2026-12-05T18:59:00Z'))).toBe(true);
        expect(abiertoAhora(new Date('2026-12-05T19:00:00Z'))).toBe(false);
    });
    it('domingo → cerrado', () => expect(abiertoAhora(new Date('2026-12-06T15:00:00Z'))).toBe(false));
    it('el navbar ya no tiene el horario escrito a mano', () => {
        expect(leer('components/PublicNavbar.tsx')).not.toMatch(/hour >= 8|593993083943|Machala/);
    });
});

describe('la web pública no descarga datos del panel', () => {
    const leerCtx = (n: string) => readFileSync(join(__dirname, '..', 'contexts', `${n}Context.tsx`), 'utf8');
    it.each(['Trabajos', 'Clientes', 'Inventario', 'Config'])('%s solo carga (y se suscribe) con sesión', (n) => {
        const s = leerCtx(n);
        expect(s).toMatch(/const conSesion = !!user;/);
        expect(s).toMatch(/if \(!conSesion\) \{/);
        expect(s).toMatch(/\}, \[fetch\w+, conSesion\]\);/);
    });
    it('el catálogo de productos sí se carga para todos (lo usa el cotizador)', () => {
        expect(leerCtx('Productos')).not.toMatch(/if \(!conSesion\)/);
    });
});

/**
 * Día 5 — panel pulido: avisos propios, confirmaciones propias, fotos a Storage, menú ordenado.
 */
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
    avisar, cerrarAviso, suscribirAvisos, textoDeError, confirmar, responderConfirmacion,
    suscribirConfirmacion, _reiniciarAvisos, type Aviso, type Confirmacion,
} from '../services/avisos';
import { medidasReducidas } from '../services/imagen';
import { buildNavGroups } from '../components/layout/navModel';

const raiz = join(__dirname, '..');
const archivosTsx = (dir: string): string[] => readdirSync(join(raiz, dir)).flatMap(n => {
    const rel = join(dir, n);
    return statSync(join(raiz, rel)).isDirectory() ? archivosTsx(rel) : /\.tsx?$/.test(n) ? [rel] : [];
});

describe('avisos propios', () => {
    let vistos: Aviso[] = [];
    let soltar: () => void;
    beforeEach(() => { vi.useFakeTimers(); _reiniciarAvisos(); soltar = suscribirAvisos(a => { vistos = a; }); });
    afterEach(() => { soltar(); _reiniciarAvisos(); vi.useRealTimers(); });

    it('muestra y se cierra solo', () => {
        avisar.exito('Guardado');
        expect(vistos).toHaveLength(1);
        expect(vistos[0]).toMatchObject({ tipo: 'exito', texto: 'Guardado' });
        vi.advanceTimersByTime(4000);
        expect(vistos).toHaveLength(0);
    });

    it('los errores duran más que los éxitos', () => {
        avisar.error('Falló');
        vi.advanceTimersByTime(4000);
        expect(vistos).toHaveLength(1);
        vi.advanceTimersByTime(4000);
        expect(vistos).toHaveLength(0);
    });

    it('no repite el mismo aviso y no pasa de 4 en pantalla', () => {
        avisar.info('Igual'); avisar.info('Igual');
        expect(vistos).toHaveLength(1);
        for (let i = 0; i < 6; i++) avisar.info(`n${i}`);
        expect(vistos).toHaveLength(4);
        expect(vistos[3].texto).toBe('n5');
    });

    it('se puede cerrar a mano', () => {
        const id = avisar.error('x');
        cerrarAviso(id);
        expect(vistos).toHaveLength(0);
    });

    it('textoDeError entiende Error, objeto de Supabase y string', () => {
        expect(textoDeError(new Error('a'))).toBe('a');
        expect(textoDeError({ message: 'b' })).toBe('b');
        expect(textoDeError('c')).toBe('c');
        expect(textoDeError(null, 'def')).toBe('def');
    });
});

describe('confirmaciones propias', () => {
    let actual: Confirmacion | null = null;
    let soltar: () => void;
    beforeEach(() => { _reiniciarAvisos(); soltar = suscribirConfirmacion(c => { actual = c; }); });
    afterEach(() => soltar());

    it('Aceptar devuelve true y cierra la ventana', async () => {
        const p = confirmar('¿Eliminar?', { peligro: true, textoAceptar: 'Eliminar' });
        expect(actual).toEqual({ texto: '¿Eliminar?', textoAceptar: 'Eliminar', peligro: true });
        responderConfirmacion(true);
        await expect(p).resolves.toBe(true);
        expect(actual).toBeNull();
    });

    it('una pregunta nueva cancela la anterior', async () => {
        const p1 = confirmar('uno');
        const p2 = confirmar('dos');
        await expect(p1).resolves.toBe(false);
        responderConfirmacion(false);
        await expect(p2).resolves.toBe(false);
    });
});

describe('candados del panel', () => {
    const fuentes = [...archivosTsx('pages'), ...archivosTsx('components')]
        .map(f => ({ f, s: readFileSync(join(raiz, f), 'utf8') }));

    it('ninguna pantalla usa alert() ni window.confirm() del navegador', () => {
        const culpables = fuentes
            .filter(({ f, s }) => !f.endsWith('Avisos.tsx') && /(?<![\w.])(window\.)?(alert|confirm)\(/.test(s))
            .map(({ f }) => f);
        expect(culpables).toEqual([]);
    });

    it('App monta <Avisos /> una vez', () => {
        expect(readFileSync(join(raiz, 'App.tsx'), 'utf8').match(/<Avisos \/>/g)).toHaveLength(1);
    });

    it('la evidencia de Producción va a Storage achicada (ya no base64 directo)', () => {
        const s = readFileSync(join(raiz, 'pages/Produccion.tsx'), 'utf8');
        expect(s).toMatch(/reducirImagen\(file\)/);
        expect(s).toMatch(/uploadFile\(foto, 'trabajos'/);
        expect(s).not.toMatch(/readAsDataURL/);
    });
});

describe('fotos achicadas', () => {
    it('baja el lado largo a 1600 y respeta la proporción', () => {
        expect(medidasReducidas(4000, 3000)).toEqual({ ancho: 1600, alto: 1200 });
        expect(medidasReducidas(3000, 4000)).toEqual({ ancho: 1200, alto: 1600 });
    });
    it('nunca agranda ni acepta medidas inválidas', () => {
        expect(medidasReducidas(800, 600)).toEqual({ ancho: 800, alto: 600 });
        expect(medidasReducidas(0, 600)).toEqual({ ancho: 0, alto: 0 });
    });
});

describe('menú ordenado', () => {
    it('sigue el camino de una orden: mostrador → taller → dinero', () => {
        const g = buildNavGroups(false);
        expect(g.map(x => x.title)).toEqual(['Mostrador', 'Taller', 'Dinero', 'Contactos']);
        expect(g[0].items.map(i => i.path)).toEqual(['/dashboard', '/nuevo', '/solicitudes', '/trabajos', '/retiros']);
        expect(g[1].items.slice(0, 3).map(i => i.path)).toEqual(['/diseno', '/produccion', '/kds']);
    });
    it('no hay dos módulos con el mismo ícono dentro de Dinero', () => {
        const iconos = buildNavGroups(false)[2].items.map(i => i.icon);
        expect(new Set(iconos).size).toBe(iconos.length);
    });
});

describe('mejoras posteriores al día 6', () => {
    const leer = (f: string) => readFileSync(join(raiz, f), 'utf8');
    it('si falla la carga de órdenes, el panel lo avisa en todas las pantallas', () => {
        expect(leer('contexts/TrabajosContext.tsx')).toMatch(/setErrorCarga\(/);
        expect(leer('components/Layout.tsx')).toMatch(/<AvisoCargaFallida \/>/);
        expect(leer('components/AvisoCargaFallida.tsx')).toMatch(/refreshData\(\)/);
    });
    it('el Monitor de Taller no dice «Sin trabajos» mientras carga', () => {
        expect(leer('pages/KDS.tsx')).toMatch(/loading \? 'Cargando…' : 'Sin trabajos'/);
    });
    it('Diseño descarta respuestas de IA/OCR de una orden que ya no está abierta', () => {
        const s = leer('pages/Diseno.tsx');
        expect(s.match(/ordenAbierta\.current !== id/g)).toHaveLength(2);
    });
});

describe('tanda del 4-dic', () => {
    const leer = (f: string) => readFileSync(join(raiz, f), 'utf8');
    it('el recibo directo no inventa orden, cantidad ni celular', () => {
        const s = leer('pages/ReciboEpson.tsx');
        expect(s).not.toMatch(/'telefono'\) \|\| '0993083943'/);
        expect(s).toMatch(/queryParams\.get\('orden'\) \|\| '0'/);
        expect(s).toMatch(/: 'S\/N';/);
    });
    it('Despacho no dice «correo enviado» si el cliente no tiene correo', () => {
        const s = leer('pages/Retiros.tsx');
        expect(s).not.toMatch(/Notificación por correo enviada/);
        expect(s).toMatch(/no tiene celular ni correo/);
    });
    it('las ventanas de Clientes, Cuentas e Inventario son accesibles (Esc, foco, role=dialog)', () => {
        for (const f of ['pages/Clientes.tsx', 'pages/Cuentas.tsx', 'pages/Inventario.tsx']) {
            const s = leer(f);
            expect(s, f).toMatch(/useVentanaModal/);
            expect(s, f).toMatch(/role="dialog" aria-modal="true"/);
        }
    });
});

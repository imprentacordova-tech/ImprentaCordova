/**
 * Extensión segura (v3.3.0): filtro de lo que manda la web, escape de textos y
 * candados sobre el código fuente para que no vuelvan los agujeros cerrados.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = join(__dirname, '../../sri-chrome-extension/Solicitador de documentos/Extension_Imprenta_Cordova');
const leer = (f: string) => readFileSync(join(BASE, f), 'utf8');

type Seg = {
  IMPRENTA: { ruc: string; codigo: string; nombre: string };
  limpiarLanzamiento: (p: unknown) => Record<string, unknown> | null;
  esc: (v: unknown) => string;
  esDelPanel: (u: unknown) => boolean;
  esDelSri: (u: unknown) => boolean;
};
let S: Seg;

beforeAll(async () => {
  await import('../../sri-chrome-extension/Solicitador de documentos/Extension_Imprenta_Cordova/seguridad.js');
  S = (globalThis as unknown as { CordovaSeguridad: Seg }).CordovaSeguridad;
});

describe('limpiarLanzamiento: lo que la web le pide a la extensión', () => {
  const ok = { requestId: 'sri-1', origen: 'nueva-orden', ruc: '0102030405001', name: 'Juan', direccion: 'Centro', docType: '1', blocks: 100, docSize: '1/4 Oficio', precioUnitario: 13 };

  it('un pedido normal pasa igual', () => {
    expect(S.limpiarLanzamiento(ok)).toEqual(ok);
  });

  it('descarta campos desconocidos y recorta textos', () => {
    const r = S.limpiarLanzamiento({ ...ok, cordovaAutoPilot: true, name: 'x'.repeat(500) })!;
    expect(r).not.toHaveProperty('cordovaAutoPilot');
    expect((r.name as string).length).toBe(200);
  });

  it('rechaza RUC, hojas o tipo con forma inválida', () => {
    expect(S.limpiarLanzamiento({ ...ok, ruc: '123' })).toBeNull();
    expect(S.limpiarLanzamiento({ ...ok, blocks: 0 })).toBeNull();
    expect(S.limpiarLanzamiento({ ...ok, blocks: 99999 })).toBeNull();
    expect(S.limpiarLanzamiento({ ...ok, blocks: 'abc' })).toBeNull();
    expect(S.limpiarLanzamiento({ ...ok, docType: '<script>' })).toBeNull();
    expect(S.limpiarLanzamiento(null)).toBeNull();
    expect(S.limpiarLanzamiento('texto')).toBeNull();
  });

  it('acepta cédula de 10 dígitos y precio raro queda en 0', () => {
    const r = S.limpiarLanzamiento({ ...ok, ruc: '0102030405', precioUnitario: -5 })!;
    expect(r.ruc).toBe('0102030405');
    expect(r.precioUnitario).toBe(0);
  });
});

describe('esc y orígenes', () => {
  it('escapa HTML', () => {
    expect(S.esc('<img src=x onerror=alert(1)>')).toBe('&lt;img src=x onerror=alert(1)&gt;');
    expect(S.esc(null)).toBe('');
  });

  it('reconoce el panel y el SRI, y nada más', () => {
    expect(S.esDelPanel('https://www.imprentacordova.net/#/nuevo')).toBe(true);
    expect(S.esDelPanel('https://imprentacordova.net.evil.com/')).toBe(false);
    expect(S.esDelSri('https://srienlinea.sri.gob.ec/facturacion-internet/x')).toBe(true);
    expect(S.esDelSri('https://srienlinea.sri.gob.ec.evil.com/')).toBe(false);
  });

  it('los datos de la imprenta viven en un solo lugar', () => {
    expect(S.IMPRENTA).toEqual({ ruc: '0702065319001', codigo: '8634', nombre: 'IMPRENTA CÓRDOVA' });
    for (const f of ['content/content.js', 'popup/popup.js', 'background.js']) {
      expect(leer(f)).not.toMatch(/['"`]0702065319001['"`]/);
    }
  });
});

describe('candados: no vuelven los agujeros', () => {
  it('overrides.js no ejecuta código tomado de la página', () => {
    const src = leer('content/overrides.js').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(src).not.toMatch(/new Function|eval\(/);
    expect(src).not.toMatch(/SRI_CLICK/);
  });

  it('el puente valida origen y datos antes de lanzar', () => {
    const src = leer('content/bridge.js');
    expect(src).toMatch(/event\.origin !== window\.location\.origin\) return;\s*const data = event\.data;\s*if \(!data \|\| data\.type !== 'CORDOVA_SRI_LAUNCH'\)/);
    expect(src).toMatch(/limpiarLanzamiento\(data\.payload\)/);
  });

  it('background revisa quién pide lanzar y quién pide funciones del portal', () => {
    const src = leer('background.js');
    expect(src).toMatch(/importScripts\('seguridad\.js'\)/);
    expect(src).toMatch(/launchSriSolicitud[\s\S]{0,400}esDelPanel\(sender/);
    expect(src).toMatch(/callFunction" && sender\.tab && self\.CordovaSeguridad\.esDelSri\(sender\.url\)/);
  });

  it('content.js no avisa a la página con targetOrigin "*" y escapa la tarjeta de aviso', () => {
    const src = leer('content/content.js');
    expect(src).not.toMatch(/postMessage\([^)]*'\*'\)/);
    expect(src).toMatch(/warn-title">⚠️ \$\{CordovaSeguridad\.esc\(title\)\}/);
    expect(src).toMatch(/warn-body"[^>]*>\$\{CordovaSeguridad\.esc\(message\)\}/);
  });

  it('seguridad.js se carga antes que los scripts que lo usan', () => {
    const m = JSON.parse(leer('manifest.json'));
    for (const cs of m.content_scripts.filter((c: { world?: string }) => c.world !== 'MAIN')) {
      expect(cs.js[0]).toBe('seguridad.js');
    }
    expect(leer('popup/popup.html').indexOf('seguridad.js')).toBeLessThan(leer('popup/popup.html').indexOf('popup.js'));
  });
});

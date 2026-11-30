import { describe, it, expect } from 'vitest';
import { puedeVer, rutaBase } from '../../services/permisos';

describe('rutaBase', () => {
  it('se queda con el primer tramo', () => {
    expect(rutaBase('/trabajos/123?x=1')).toBe('/trabajos');
    expect(rutaBase('/')).toBe('/');
    expect(rutaBase('')).toBe('/');
  });
});

describe('puedeVer', () => {
  it('Admin y root ven todo', () => {
    for (const r of ['/usuarios', '/finanzas', '/registro', '/configuracion', '/cuentas']) {
      expect(puedeVer('Admin', r)).toBe(true);
      expect(puedeVer('root', r)).toBe(true);
    }
  });

  it('Operador no entra a usuarios, auditoría, configuración ni flujo de caja (ni escribiendo la URL)', () => {
    for (const r of ['/usuarios', '/registro', '/configuracion/x', '/finanzas']) expect(puedeVer('Operador', r)).toBe(false);
    for (const r of ['/dashboard', '/nuevo', '/cuentas', '/facturacion', '/trabajos/9']) expect(puedeVer('Operador', r)).toBe(true);
  });

  it('Diseñador además no cobra ni factura', () => {
    expect(puedeVer('Diseñador', '/cuentas')).toBe(false);
    expect(puedeVer('Diseñador', '/facturacion')).toBe(false);
    expect(puedeVer('Diseñador', '/diseno')).toBe(true);
  });

  it('sin rol no ve nada', () => {
    expect(puedeVer(undefined, '/dashboard')).toBe(false);
  });
});

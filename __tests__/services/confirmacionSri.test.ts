import { describe, it, expect } from 'vitest';
import { opcionesActividad, normalizarCelular, validarConfirmacion, saldoCon, telefonosConPrincipal, ACTIVIDAD_GENERAL } from '../../services/confirmacionSri';

describe('confirmación de orden del SRI', () => {
  it('opcionesActividad: actual primero, las del cliente y la general, sin repetir', () => {
    expect(opcionesActividad({ actividades: 'venta de ropa|Venta de ropa | taller' }, 'TALLER')).toEqual(['TALLER', 'VENTA DE ROPA', ACTIVIDAD_GENERAL]);
    expect(opcionesActividad(null)).toEqual([ACTIVIDAD_GENERAL]);
  });

  it('normalizarCelular acepta formatos comunes de Ecuador', () => {
    expect(normalizarCelular('0991234567')).toBe('0991234567');
    expect(normalizarCelular('+593 99 123 4567')).toBe('0991234567');
    expect(normalizarCelular('099-123-4567')).toBe('0991234567');
    expect(normalizarCelular('072345678')).toBeNull();
    expect(normalizarCelular('')).toBeNull();
  });

  it('validarConfirmacion', () => {
    const ok = { abono: 5, celular: '0991234567', actividad: 'TALLER' };
    expect(validarConfirmacion(ok, 13)).toBeNull();
    expect(validarConfirmacion({ ...ok, abono: -1 }, 13)).toMatch(/negativo/);
    expect(validarConfirmacion({ ...ok, abono: 20 }, 13)).toMatch(/total/);
    expect(validarConfirmacion({ ...ok, celular: '123' }, 13)).toMatch(/09/);
    expect(validarConfirmacion({ ...ok, celular: '' }, 13)).toBeNull();
    expect(validarConfirmacion({ ...ok, actividad: ' ' }, 13)).toMatch(/actividad/);
  });

  it('saldo y teléfonos', () => {
    expect(saldoCon({ total: 13 }, 5.5)).toBe(7.5);
    expect(saldoCon({ total: 13 }, 20)).toBe(0);
    expect(telefonosConPrincipal(['072000000', '0991234567'], '+593991234567')).toEqual(['0991234567', '072000000']);
    expect(telefonosConPrincipal(['072000000'], 'x')).toEqual(['072000000']);
  });
});

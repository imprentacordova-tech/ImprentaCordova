const test = require('node:test');
const assert = require('node:assert/strict');
const { limpiarRuc, validarClaveSri, validarLote, filaPanel } = require('../sriClavesRules');

const ahora = new Date('2026-12-01T10:00:00Z');

test('limpiarRuc acepta 10 o 13 dígitos con o sin guiones', () => {
    assert.equal(limpiarRuc('0702065319001'), '0702065319001');
    assert.equal(limpiarRuc('070206531-9'), '0702065319');
    assert.equal(limpiarRuc('123'), null);
    assert.equal(limpiarRuc(null), null);
});

test('validarClaveSri arma la fila con columnas reales (updated_at, no updatedAt)', () => {
    const r = validarClaveSri({ ruc: '0702065319001', password: ' Clave.2026 ', origen: 'Orden', updatedAt: 'x', extra: 1 }, ahora);
    assert.deepEqual(r, { ok: true, fila: { ruc: '0702065319001', password: 'Clave.2026', origen: 'Orden', updated_at: ahora.toISOString() } });
});

test('validarClaveSri rechaza RUC malo y clave vacía o enorme', () => {
    assert.match(validarClaveSri({ ruc: '12', password: 'x' }).error, /10 o 13/);
    assert.match(validarClaveSri({ ruc: '0702065319', password: '  ' }).error, /vacía/);
    assert.match(validarClaveSri({ ruc: '0702065319', password: 'x'.repeat(101) }).error, /larga/);
});

test('validarLote descarta inválidas y deja la última de cada RUC', () => {
    const r = validarLote([
        { ruc: '0702065319', password: 'a' },
        { ruc: 'xx', password: 'b' },
        { ruc: '0702065319', password: 'c' },
    ], ahora);
    assert.equal(r.descartadas, 1);
    assert.equal(r.filas.length, 1);
    assert.equal(r.filas[0].password, 'c');
    assert.deepEqual(validarLote('no-es-lista'), { filas: [], descartadas: 0 });
});

test('filaPanel traduce updated_at → updatedAt', () => {
    assert.deepEqual(filaPanel({ ruc: '1', password: null, origen: null, updated_at: 'f' }), { ruc: '1', password: '', origen: '', updatedAt: 'f' });
});

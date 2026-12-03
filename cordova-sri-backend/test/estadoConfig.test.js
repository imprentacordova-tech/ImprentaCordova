const test = require('node:test');
const assert = require('node:assert/strict');
const { estadoConfig } = require('../estadoConfig');

test('sin variables: nada listo', () => {
    assert.deepEqual(estadoConfig({}), { sesiones: false, baseDeDatos: false, correo: false, ia: false, listoParaCorte: false });
});

test('SESSION_SECRET corto no cuenta (mínimo 32 caracteres)', () => {
    assert.equal(estadoConfig({ SESSION_SECRET: 'corto' }).sesiones, false);
    assert.equal(estadoConfig({ SESSION_SECRET: 'x'.repeat(32) }).sesiones, true);
});

test('listo para el corte con sesión + base de datos', () => {
    const e = estadoConfig({ SESSION_SECRET: 'x'.repeat(40), SUPABASE_URL: 'https://a.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'k' });
    assert.equal(e.listoParaCorte, true);
});

test('nunca devuelve valores, solo sí/no', () => {
    const e = estadoConfig({ SESSION_SECRET: 'secreto-super-largo-de-mas-de-32-caracteres', SUPABASE_SERVICE_ROLE_KEY: 'clave' });
    for (const v of Object.values(e)) assert.equal(typeof v, 'boolean');
    assert.ok(!JSON.stringify(e).includes('secreto'));
});

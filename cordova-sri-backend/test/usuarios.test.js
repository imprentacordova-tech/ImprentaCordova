const test = require('node:test');
const assert = require('node:assert/strict');
const { cifrarClave, verificarClave, necesitaCifrar, esCifrada } = require('../claves');
const { evaluarLogin } = require('../loginRules');
const { validarUsuario, filaPublica, nombreRepetido } = require('../usuariosRules');

const admin = { sub: 'adm-1' };
const base = (extra = {}) => ({ nombre: 'Ana', email: 'ana@x.com', rol: 'Operador', estado: 'Activo', require_password: true, password: 'secreta1', ...extra });

test('cifrarClave + verificarClave: ida y vuelta, y la cifrada no contiene la clave', () => {
    const c = cifrarClave('secreta1', 2000);
    assert.ok(esCifrada(c));
    assert.ok(!c.includes('secreta1'));
    assert.equal(verificarClave(c, 'secreta1'), true);
    assert.equal(verificarClave(c, 'otra'), false);
    assert.notEqual(cifrarClave('secreta1', 2000), c, 'sal distinta en cada cifrado');
});

test('verificarClave acepta filas viejas en texto plano y rechaza basura', () => {
    assert.equal(verificarClave('clave123', 'clave123'), true);
    assert.equal(verificarClave('clave123', 'x'), false);
    assert.equal(verificarClave('', ''), false);
    assert.equal(verificarClave('pbkdf2$abc$$', 'x'), false);
    assert.equal(verificarClave('pbkdf2$10$AAAA$AAAA', 'x'), false);
});

test('login con clave en texto plano correcta pide cifrarla; cifrada no', () => {
    const plano = { id: 'u', nombre: 'Ana', rol: 'Operador', estado: 'Activo', require_password: true, password: 'secreta1' };
    assert.equal(evaluarLogin(plano, 'secreta1').cifrar, true);
    const cifrado = { ...plano, password: cifrarClave('secreta1', 2000) };
    const r = evaluarLogin(cifrado, 'secreta1');
    assert.equal(r.ok, true);
    assert.equal(r.cifrar, false);
    assert.equal(evaluarLogin(cifrado, 'mala').ok, false);
    assert.equal(necesitaCifrar(null), false);
});

test('validarUsuario: guarda la contraseña cifrada, nunca en texto plano', () => {
    const r = validarUsuario(base(), admin, null);
    assert.equal(r.ok, true);
    assert.ok(esCifrada(r.fila.password));
    assert.equal(verificarClave(r.fila.password, 'secreta1'), true);
});

test('validarUsuario: contraseña vacía en una edición = no se toca', () => {
    const r = validarUsuario(base({ password: '' }), admin, { id: 'u1', password: 'pbkdf2$...' });
    assert.equal(r.ok, true);
    assert.equal('password' in r.fila, false);
});

test('validarUsuario: errores claros', () => {
    assert.match(validarUsuario(base({ nombre: ' ' }), admin, null).error, /nombre/);
    assert.match(validarUsuario(base({ email: 'no' }), admin, null).error, /correo/);
    assert.match(validarUsuario(base({ rol: 'Root' }), admin, null).error, /Rol/);
    assert.match(validarUsuario(base({ password: '123' }), admin, null).error, /6 y 72/);
    assert.match(validarUsuario(base({ password: '' }), admin, null).error, /contraseña/);
    assert.match(validarUsuario(base({ rol: 'Admin', require_password: false, password: '' }), admin, null).error, /administrador/);
});

test('validarUsuario: un admin no puede desactivarse ni quitarse el rol a sí mismo', () => {
    const yo = { id: 'adm-1', password: 'pbkdf2$x' };
    assert.match(validarUsuario(base({ rol: 'Admin', estado: 'Inactivo', password: '' }), admin, yo).error, /propio/);
    assert.match(validarUsuario(base({ rol: 'Operador', password: '' }), admin, yo).error, /rol de administrador/);
    assert.equal(validarUsuario(base({ rol: 'Admin', password: '' }), admin, yo).ok, true);
});

test('filaPublica nunca expone la contraseña', () => {
    const p = filaPublica({ id: 'u', nombre: 'Ana', email: 'a@x.com', rol: 'Operador', estado: 'Activo', require_password: true, password: 'secreta1' });
    assert.equal('password' in p, false);
    assert.equal(p.tiene_clave, true);
    assert.equal(p.clave_cifrada, false);
    assert.ok(!JSON.stringify(p).includes('secreta1'));
});

test('nombreRepetido ignora mayúsculas y la propia fila', () => {
    const filas = [{ id: 'a', nombre: 'Pedro' }, { id: 'b', nombre: 'Ana' }];
    assert.equal(nombreRepetido(filas, 'pedro ', 'b'), true);
    assert.equal(nombreRepetido(filas, 'Pedro', 'a'), false);
});

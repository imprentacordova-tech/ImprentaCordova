import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { cifrarClave, verificarClave, esCifrada } from '../../services/claves';
import { problemasUsuario, usuariosBloqueados, validarFormulario, UsuarioPanel } from '../../services/usuariosService';

const requerir = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-require-imports
const servidor = requerir('../../cordova-sri-backend/claves.js');

const u = (extra: Partial<UsuarioPanel> = {}): UsuarioPanel => ({
  id: 'u1', nombre: 'Ana', email: 'ana@x.com', rol: 'Operador', estado: 'Activo', ultimoAcceso: null,
  requirePassword: true, tieneClave: true, claveCifrada: true, ...extra,
});

describe('claves (WebCrypto) compatibles con el servidor', () => {
  it('cifra y verifica en el navegador', async () => {
    const c = await cifrarClave('secreta1', 2000);
    expect(esCifrada(c)).toBe(true);
    expect(c).not.toContain('secreta1');
    expect(await verificarClave(c, 'secreta1')).toBe(true);
    expect(await verificarClave(c, 'otra')).toBe(false);
  });

  it('lo cifrado en el panel lo verifica el servidor, y al revés', async () => {
    const delPanel = await cifrarClave('secreta1', 2000);
    expect(servidor.verificarClave(delPanel, 'secreta1')).toBe(true);
    const delServidor = servidor.cifrarClave('secreta1', 2000);
    expect(await verificarClave(delServidor, 'secreta1')).toBe(true);
    expect(await verificarClave(delServidor, 'mala')).toBe(false);
  });

  it('acepta filas viejas en texto plano y rechaza basura', async () => {
    expect(await verificarClave('clave123', 'clave123')).toBe(true);
    expect(await verificarClave(null, '')).toBe(false);
    expect(await verificarClave('pbkdf2$2000$@@$@@', 'x')).toBe(false);
  });
});

describe('problemasUsuario (quién quedaría afuera en el corte)', () => {
  it('admin sin contraseña bloquea', () => {
    const a = u({ rol: 'Admin', requirePassword: false, tieneClave: false });
    expect(problemasUsuario(a, [a]).map(p => p.codigo)).toEqual(['ADMIN_SIN_CLAVE']);
    expect(usuariosBloqueados([a])).toHaveLength(1);
  });

  it('pide contraseña sin tener una: bloquea', () => {
    const x = u({ tieneClave: false, claveCifrada: false });
    expect(problemasUsuario(x, [x]).some(p => p.codigo === 'SIN_CLAVE' && p.bloquea)).toBe(true);
  });

  it('nombres repetidos (sin importar mayúsculas) bloquean a los dos', () => {
    const a = u({ id: 'a', nombre: 'Pedro' });
    const b = u({ id: 'b', nombre: 'pedro ' });
    expect(usuariosBloqueados([a, b]).map(x => x.id)).toEqual(['a', 'b']);
  });

  it('clave en texto plano: aviso leve, no bloquea', () => {
    const x = u({ claveCifrada: false });
    const p = problemasUsuario(x, [x]);
    expect(p).toEqual([expect.objectContaining({ codigo: 'CLAVE_SIN_CIFRAR', bloquea: false })]);
    expect(usuariosBloqueados([x])).toHaveLength(0);
  });

  it('un inactivo no cuenta como bloqueado (ya no entra a propósito)', () => {
    const x = u({ estado: 'Inactivo', rol: 'Admin', requirePassword: false, tieneClave: false });
    expect(usuariosBloqueados([x])).toHaveLength(0);
  });

  it('operador sin contraseña y sin pedirla: sin problemas', () => {
    const x = u({ requirePassword: false, tieneClave: false, claveCifrada: false });
    expect(problemasUsuario(x, [x])).toEqual([]);
  });
});

describe('validarFormulario', () => {
  const base = { nombre: 'Ana', email: 'ana@x.com', rol: 'Operador' as const, estado: 'Activo' as const, requirePassword: true, password: 'secreta1' };
  it('ok con datos completos', () => expect(validarFormulario(base)).toBeNull());
  it('admin necesita contraseña', () => {
    expect(validarFormulario({ ...base, rol: 'Admin', password: '' })).toMatch(/administrador/);
    expect(validarFormulario({ ...base, rol: 'Admin', password: '' }, u({ rol: 'Admin' }))).toBeNull();
  });
  it('contraseña corta o correo inválido', () => {
    expect(validarFormulario({ ...base, password: '123' })).toMatch(/6 y 72/);
    expect(validarFormulario({ ...base, email: 'x' })).toMatch(/correo/);
  });
  it('edición sin tocar la contraseña existente', () => {
    expect(validarFormulario({ ...base, password: '' }, u())).toBeNull();
    expect(validarFormulario({ ...base, password: '' }, u({ tieneClave: false }))).toMatch(/contraseña/);
  });
});

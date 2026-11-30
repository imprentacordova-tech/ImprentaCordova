/**
 * Reglas puras de la gestión de usuarios (solo administradores) — ver test/usuarios.test.js.
 * El servidor nunca devuelve la contraseña: solo si el usuario tiene una y si está cifrada.
 */
const { cifrarClave, esCifrada } = require('./claves');
const { esRolAdmin } = require('./loginRules');

const ROLES = ['Admin', 'Operador', 'Diseñador'];
const ESTADOS = ['Activo', 'Inactivo'];
const COLUMNAS_PUBLICAS = 'id,nombre,email,rol,estado,ultimo_acceso,require_password,password';

/** Fila de `users` → lo que ve el panel (sin la contraseña). */
const filaPublica = (u) => ({
    id: u.id,
    nombre: u.nombre,
    email: u.email,
    rol: u.rol,
    estado: u.estado,
    ultimo_acceso: u.ultimo_acceso || null,
    require_password: Boolean(u.require_password),
    tiene_clave: Boolean(u.password),
    clave_cifrada: esCifrada(u.password),
});

/**
 * Valida y arma la fila a guardar. `password` vacío = no cambiarla.
 * @param {object} body lo que manda el panel
 * @param {{sub:string}} operador quien hace el cambio
 * @param {object|null} actual fila actual (si es edición)
 * @returns {{ok:true,fila:object} | {ok:false,error:string}}
 */
function validarUsuario(body, operador, actual) {
    const nombre = String(body?.nombre || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const rol = String(body?.rol || 'Operador');
    const estado = String(body?.estado || 'Activo');
    const password = String(body?.password || '');
    const requirePassword = Boolean(body?.require_password);

    if (!nombre || nombre.length > 80) return { ok: false, error: 'Escribí el nombre (máximo 80 letras).' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'El correo no es válido.' };
    if (!ROLES.includes(rol)) return { ok: false, error: 'Rol no válido.' };
    if (!ESTADOS.includes(estado)) return { ok: false, error: 'Estado no válido.' };
    if (password && (password.length < 6 || password.length > 72)) {
        return { ok: false, error: 'La contraseña debe tener entre 6 y 72 caracteres.' };
    }
    const tendraClave = Boolean(password) || Boolean(actual?.password);
    if (requirePassword && !tendraClave) return { ok: false, error: 'Escribí una contraseña para este usuario.' };
    if (esRolAdmin(rol) && (!requirePassword || !tendraClave)) {
        return { ok: false, error: 'Un administrador tiene que entrar con contraseña.' };
    }
    if (actual && actual.id === operador?.sub) {
        if (estado !== 'Activo') return { ok: false, error: 'No podés desactivar tu propio usuario.' };
        if (!esRolAdmin(rol)) return { ok: false, error: 'No podés quitarte el rol de administrador.' };
    }

    const fila = { nombre, email, rol, estado, require_password: requirePassword };
    if (password) fila.password = cifrarClave(password);
    return { ok: true, fila };
}

/** ¿Hay otro usuario con el mismo nombre (sin distinguir mayúsculas)? El login necesita nombres únicos. */
const nombreRepetido = (filas, nombre, idPropio) =>
    filas.some(f => f.id !== idPropio && String(f.nombre || '').trim().toLowerCase() === nombre.trim().toLowerCase());

module.exports = { validarUsuario, filaPublica, nombreRepetido, ROLES, ESTADOS, COLUMNAS_PUBLICAS };

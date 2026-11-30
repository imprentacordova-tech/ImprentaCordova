/**
 * Reglas puras del login de operadores (sin red ni Express) — ver test/loginRules.test.js.
 */
const { verificarClave, necesitaCifrar } = require('./claves');

const esRolAdmin = (rol) => ['admin', 'root'].includes(String(rol || '').toLowerCase());

/**
 * @param {{id,nombre,rol,estado,password,require_password}|null} u fila de `users`
 * @returns {{ok:true,user:{id,nombre,rol},cifrar:boolean} | {ok:false,motivo:'NO_EXISTE'|'INACTIVO'|'CLAVE'|'ADMIN_SIN_CLAVE'}}
 *   `cifrar`: la contraseña era correcta pero estaba en texto plano → guardarla cifrada.
 */
function evaluarLogin(u, passwordIngresada) {
    if (!u) return { ok: false, motivo: 'NO_EXISTE' };
    if (u.estado !== 'Activo') return { ok: false, motivo: 'INACTIVO' };
    if (!u.require_password) {
        // Un Admin sin contraseña es la puerta abierta de hoy: no se le emite sesión.
        if (esRolAdmin(u.rol)) return { ok: false, motivo: 'ADMIN_SIN_CLAVE' };
    } else if (!u.password || !verificarClave(u.password, passwordIngresada || '')) {
        return { ok: false, motivo: 'CLAVE' };
    }
    return {
        ok: true,
        user: { id: u.id, nombre: u.nombre, rol: u.rol },
        cifrar: Boolean(u.require_password) && necesitaCifrar(u.password),
    };
}

/** Intentos fallidos por clave (ip|nombre) en una ventana deslizante. En memoria: se reinicia con el proceso. */
class LimitadorIntentos {
    constructor(maximo = 5, ventanaMs = 10 * 60 * 1000) {
        this.maximo = maximo;
        this.ventanaMs = ventanaMs;
        this.fallos = new Map();
    }
    _recientes(clave, ahora) {
        const lista = (this.fallos.get(clave) || []).filter(t => ahora - t <= this.ventanaMs);
        if (lista.length) this.fallos.set(clave, lista); else this.fallos.delete(clave);
        return lista;
    }
    bloqueado(clave, ahora = Date.now()) {
        return this._recientes(clave, ahora).length >= this.maximo;
    }
    fallo(clave, ahora = Date.now()) {
        this.fallos.set(clave, [...this._recientes(clave, ahora), ahora]);
    }
    exito(clave) {
        this.fallos.delete(clave);
    }
}

module.exports = { evaluarLogin, LimitadorIntentos, esRolAdmin };

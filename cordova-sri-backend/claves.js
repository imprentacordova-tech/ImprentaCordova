/**
 * Contraseñas de operadores cifradas con PBKDF2-SHA256 (node:crypto).
 *
 * Formato guardado en `users.password`: `pbkdf2$<iteraciones>$<sal b64>$<hash b64>`.
 * Es el mismo formato que arma el panel con WebCrypto (services/claves.ts), así una
 * contraseña cargada desde cualquiera de los dos lados se verifica en el otro.
 * Las filas viejas tienen la contraseña en texto plano: se aceptan y el login las
 * vuelve a guardar cifradas (ver `necesitaCifrar`).
 */
const crypto = require('node:crypto');

const ITERACIONES = 210000;
const PREFIJO = 'pbkdf2$';

const iguales = (a, b) => {
    const x = Buffer.from(String(a));
    const y = Buffer.from(String(b));
    return x.length === y.length && crypto.timingSafeEqual(x, y);
};

const esCifrada = (guardada) => typeof guardada === 'string' && guardada.startsWith(PREFIJO);

function cifrarClave(plana, iteraciones = ITERACIONES) {
    const sal = crypto.randomBytes(16);
    const hash = crypto.pbkdf2Sync(String(plana), sal, iteraciones, 32, 'sha256');
    return `${PREFIJO}${iteraciones}$${sal.toString('base64')}$${hash.toString('base64')}`;
}

/** true si `ingresada` corresponde a `guardada` (cifrada o, en filas viejas, texto plano). */
function verificarClave(guardada, ingresada) {
    if (!guardada) return false;
    if (!esCifrada(guardada)) return iguales(guardada, ingresada || '');
    const partes = guardada.split('$');
    if (partes.length !== 4) return false;
    const iteraciones = Number(partes[1]);
    if (!Number.isInteger(iteraciones) || iteraciones < 1000 || iteraciones > 5000000) return false;
    const sal = Buffer.from(partes[2], 'base64');
    const esperado = Buffer.from(partes[3], 'base64');
    if (!sal.length || esperado.length !== 32) return false;
    const calculado = crypto.pbkdf2Sync(String(ingresada || ''), sal, iteraciones, 32, 'sha256');
    return crypto.timingSafeEqual(calculado, esperado);
}

/** La fila todavía tiene la contraseña en texto plano (hay que cifrarla). */
const necesitaCifrar = (guardada) => Boolean(guardada) && !esCifrada(guardada);

module.exports = { cifrarClave, verificarClave, necesitaCifrar, esCifrada, ITERACIONES };

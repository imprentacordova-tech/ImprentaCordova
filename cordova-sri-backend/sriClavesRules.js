/**
 * Claves del SRI de los clientes (tabla `sri_credentials`). Reglas puras — ver
 * test/sriClaves.test.js. Solo se leen/escriben desde el servidor con sesión: antes
 * cualquiera las leía con la clave pública de Supabase.
 */

/** RUC (13) o cédula (10) solo dígitos; null si no sirve. */
const limpiarRuc = (v) => {
    const d = String(v || '').replace(/\D/g, '');
    return d.length === 10 || d.length === 13 ? d : null;
};

/**
 * @returns {{ok:true,fila:{ruc,password,origen,updated_at}} | {ok:false,error:string}}
 */
function validarClaveSri(body, ahora = new Date()) {
    const ruc = limpiarRuc(body?.ruc);
    if (!ruc) return { ok: false, error: 'El RUC o cédula debe tener 10 o 13 dígitos.' };
    const password = String(body?.password ?? '').trim();
    if (!password || password.length > 100) return { ok: false, error: 'La clave del SRI está vacía o es demasiado larga.' };
    const origen = String(body?.origen || '').trim().slice(0, 120) || null;
    return { ok: true, fila: { ruc, password, origen, updated_at: ahora.toISOString() } };
}

/** Importación en lote: separa válidas y cuenta las descartadas; si un RUC se repite gana la última. */
function validarLote(lista, ahora = new Date()) {
    const porRuc = new Map();
    let descartadas = 0;
    for (const item of Array.isArray(lista) ? lista : []) {
        const v = validarClaveSri(item, ahora);
        if (v.ok) porRuc.set(v.fila.ruc, v.fila); else descartadas++;
    }
    return { filas: [...porRuc.values()], descartadas };
}

/** Fila de la base → lo que usa el panel. */
const filaPanel = (f) => ({ ruc: f.ruc, password: f.password || '', origen: f.origen || '', updatedAt: f.updated_at || null });

module.exports = { limpiarRuc, validarClaveSri, validarLote, filaPanel };

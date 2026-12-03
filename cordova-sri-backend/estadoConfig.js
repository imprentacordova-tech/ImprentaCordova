/**
 * Semáforo de configuración para /ping.
 *
 * Dice SÍ o NO por cada variable que necesita el corte, para comprobarlo abriendo
 * https://cordova-sri-api.onrender.com/ping sin entrar a Render. NUNCA devuelve
 * valores, largos ni partes de las claves: solo booleanos.
 */
function estadoConfig(env = process.env) {
    const hay = (k) => typeof env[k] === 'string' && env[k].trim() !== '';
    const config = {
        sesiones: hay('SESSION_SECRET') && env.SESSION_SECRET.length >= 32,
        baseDeDatos: hay('SUPABASE_URL') && hay('SUPABASE_SERVICE_ROLE_KEY'),
        correo: hay('RESEND_API_KEY'),
        ia: hay('GEMINI_API_KEY'),
    };
    return { ...config, listoParaCorte: config.sesiones && config.baseDeDatos };
}

module.exports = { estadoConfig };

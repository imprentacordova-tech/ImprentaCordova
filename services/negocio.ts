/**
 * Datos del negocio — UN SOLO LUGAR
 * =================================
 *
 * Antes había 4 direcciones y 3 horarios distintos repartidos en el sitio
 * (Calle Colón / Av. Las Palmeras / Av. Rocafuerte; Pasaje / Machala).
 * Ahora todo el sitio público, el SEO de Google y los mensajes al cliente
 * leen de acá. Si algo cambia, se cambia SOLO en este archivo.
 *
 * ⚠️ `POR_CONFIRMAR` lista lo que el dueño todavía no validó. La dirección sale del
 * RECIBO PREIMPRESO en offset («Colón entre Sucre y Rocafuerte • Pasaje»), que
 * coincide con la que ya tenía el SEO («Calle Colón e/ Sucre, diagonal al Parque
 * Central»). Las coordenadas del mapa NO coinciden (el pin cae en un terreno vacío). Cuando el dueño confirme, se corrige acá y se vacía la lista.
 */

export const SITIO_URL = 'https://www.imprentacordova.net';

export const NEGOCIO = {
    nombre: 'Imprenta Córdova',
    ruc: '0702065319001',
    codigoSri: '8634',
    /** Teléfono para mostrar y para llamar. */
    telefono: '099 308 3943',
    telefonoE164: '+593993083943',
    /** Número para WhatsApp (sin + ni espacios). */
    whatsapp: '593993083943',
    correo: 'contacto@imprentacordova.net',
    direccion: {
        calle: 'Calle Colón entre Sucre y Rocafuerte',
        ciudad: 'Pasaje',
        provincia: 'El Oro',
        codigoPostal: '070102',
        pais: 'EC',
    },
    geo: { lat: -3.3261, lng: -79.9567 },
    /** Horario para Google (formato 24 h) y para mostrar. */
    horario: [
        { dias: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], abre: '08:00', cierra: '18:00', texto: 'Lun–Vie 8:00–18:00' },
        { dias: ['Saturday'], abre: '08:00', cierra: '14:00', texto: 'Sáb 8:00–14:00' },
    ],
    redes: {
        facebook: 'https://www.facebook.com/imprentacordova',
        instagram: 'https://www.instagram.com/imprentacordova',
    },
} as const;

/** Lo que el dueño tiene que confirmar (ver TABLERO.md). */
export const POR_CONFIRMAR = ['direccion', 'horario', 'redes', 'geo'] as const;

/** "Av. Rocafuerte, Pasaje, El Oro" */
export const direccionCorta = () =>
    `${NEGOCIO.direccion.calle}, ${NEGOCIO.direccion.ciudad}, ${NEGOCIO.direccion.provincia}`;

/** "Lun–Vie 8:00–18:00 · Sáb 8:00–14:00" */
export const horarioTexto = () => NEGOCIO.horario.map(h => h.texto).join(' · ');

/** Enlace de WhatsApp con mensaje prellenado. */
export const enlaceWhatsApp = (mensaje = '') =>
    `https://wa.me/${NEGOCIO.whatsapp}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ''}`;

/** Abre Google Maps en el local (para el botón «Cómo llegar»). */
export const enlaceMapa = () =>
    `https://www.google.com/maps/search/?api=1&query=${NEGOCIO.geo.lat},${NEGOCIO.geo.lng}`;

/** Mapa para incrustar en la página (gratis, sin clave de Google). */
export const mapaIncrustado = () =>
    `https://www.google.com/maps?q=${NEGOCIO.geo.lat},${NEGOCIO.geo.lng}&z=16&output=embed`;

const DIAS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const aMinutos = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

/** ¿El taller está abierto en este momento? (hora de Ecuador, UTC-5, sin horario de verano) */
export function abiertoAhora(fecha: Date = new Date()): boolean {
    const ec = new Date(fecha.getTime() - 5 * 60 * 60000);
    const dia = DIAS_EN[ec.getUTCDay()];
    const min = ec.getUTCHours() * 60 + ec.getUTCMinutes();
    return NEGOCIO.horario.some(h =>
        (h.dias as readonly string[]).includes(dia) && min >= aMinutos(h.abre) && min < aMinutos(h.cierra));
}

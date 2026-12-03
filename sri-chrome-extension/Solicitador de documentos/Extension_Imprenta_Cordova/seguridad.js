/**
 * Seguridad y datos fijos de la extensión — Imprenta Córdova
 * ==========================================================
 *
 * Se carga en el puente (imprentacordova.net), en el portal del SRI, en el
 * popup y en el service worker. Todo lo que llega "de afuera" (la página web,
 * el portal del SRI) pasa por acá antes de guardarse o mostrarse.
 *
 * Tiene pruebas en `__tests__/extension/seguridad.test.ts`.
 */
(function (global) {
  'use strict';

  /** Datos de la imprenta en un solo lugar (antes estaban repetidos en 4 archivos). */
  const IMPRENTA = Object.freeze({
    ruc: '0702065319001',
    codigo: '8634',
    nombre: 'IMPRENTA CÓRDOVA',
  });

  const texto = (v, max) => String(v === null || v === undefined ? '' : v)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, max);

  /**
   * Revisa el pedido de "lanzar solicitud" que manda la web. Devuelve una copia
   * limpia con solo los campos conocidos, o null si no tiene forma de pedido real
   * (así una página o un iframe ajeno no puede abrir el SRI con datos inventados).
   */
  function limpiarLanzamiento(p) {
    if (!p || typeof p !== 'object') return null;
    const ruc = String(p.ruc || '').replace(/\D/g, '');
    if (ruc && ruc.length !== 10 && ruc.length !== 13) return null;
    const blocks = Number(p.blocks);
    if (!Number.isInteger(blocks) || blocks < 1 || blocks > 5000) return null;
    const docType = String(p.docType === undefined ? '1' : p.docType);
    if (!/^\d{1,2}$/.test(docType)) return null;
    const precio = Number(p.precioUnitario);
    return {
      requestId: texto(p.requestId, 64),
      origen: p.origen === 'nueva-orden' ? 'nueva-orden' : '',
      ruc,
      name: texto(p.name, 200),
      direccion: texto(p.direccion, 300),
      docType,
      blocks,
      docSize: texto(p.docSize, 40),
      precioUnitario: Number.isFinite(precio) && precio >= 0 && precio < 100000 ? precio : 0,
    };
  }

  /** Escapa texto para meterlo en HTML. */
  function esc(v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Mensaje para el operador según cómo respondió el servidor de la imprenta.
   * `status` es el que deja CordovaApi en el error (0 = sin red, 408 = tardó).
   */
  function mensajeConexion(status) {
    switch (Number(status)) {
      case 401: return 'Sin sesión: abrí el panel de Córdova (imprentacordova.net), iniciá sesión y volvé a guardar.';
      case 403: return 'Tu usuario no tiene permiso para registrar órdenes. Pedile al administrador que lo revise.';
      case 426: return 'La extensión está desactualizada: descargá la última desde el panel (Sistema → Descargar Extensión).';
      case 0:
      case 408: return 'No hubo respuesta del servidor (puede estar arrancando). Esperá un minuto y guardá desde el panel lateral.';
      default: return 'El servidor no aceptó la orden. Guardala desde el panel lateral o cargala a mano en la web.';
    }
  }

  const ORIGEN_PANEL = /^https:\/\/(www\.)?imprentacordova\.net(\/|$)/;
  const ORIGEN_SRI = /^https:\/\/srienlinea\.sri\.gob\.ec(\/|$)/;

  /** ¿La URL (sender.url / location.origin) es del panel de la imprenta? */
  const esDelPanel = (url) => ORIGEN_PANEL.test(String(url || ''));
  /** ¿La URL es del portal del SRI? */
  const esDelSri = (url) => ORIGEN_SRI.test(String(url || ''));

  global.CordovaSeguridad = Object.freeze({ IMPRENTA, limpiarLanzamiento, esc, esDelPanel, esDelSri, mensajeConexion });
})(typeof self !== 'undefined' ? self : this);

// Filtro de datos externos y datos fijos de la imprenta (CordovaSeguridad).
importScripts('seguridad.js');

// Consulta de trabajos listos en Vitrina (100% GRATIS - CERO TOKENS DE IA)
async function actualizarBadgeRetiros() {
  try {
    const res = await fetch('https://cordova-sri-api.onrender.com/api/v1/trabajos/vitrina-count');
    const data = await res.json();
    if (data && typeof data.count === 'number') {
      if (data.count > 0) {
        chrome.action.setBadgeText({ text: String(data.count) });
        chrome.action.setBadgeBackgroundColor({ color: '#16a34a' });
        chrome.action.setTitle({ title: `Imprenta Córdova: ${data.count} trabajo(s) listos para retiro en Vitrina` });
      } else {
        chrome.action.setBadgeText({ text: '' });
        chrome.action.setTitle({ title: 'Imprenta Córdova Solicitador SRI' });
      }
    }
  } catch (e) {
    // Modo offline silencioso
  }
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.remove('cordova_imprenta_pass');
  // Inicializar cantidad predeterminada
  chrome.storage.local.get(['cordovaBlocks'], (result) => {
    if (!result.cordovaBlocks) {
      chrome.storage.local.set({ cordovaBlocks: 100 });
    }
  });

  // Alarma periódica cada 5 minutos (100% gratuito, cero consumo de tokens)
  chrome.alarms.create('checkVitrina', { periodInMinutes: 5 });
  actualizarBadgeRetiros();
  console.log("Extension Imprenta Cordova Solicitador iniciada.");
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'checkVitrina') {
    actualizarBadgeRetiros();
  }
});

chrome.runtime.onStartup.addListener(() => {
  // v3: la clave del SRI ya no se guarda en disco; se borra la que dejó la v2.
  chrome.storage.local.remove('cordova_imprenta_pass');
  actualizarBadgeRetiros();
});

// La sesión del operador vive en storage.session (se borra al cerrar Chrome) y la
// leen también los content scripts del SRI (cordovaApi.js).
try {
  chrome.storage.session.setAccessLevel({ accessLevel: 'TRUSTED_AND_UNTRUSTED_CONTEXTS' });
} catch (e) { /* Chrome < 102 */ }

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "setSession") {
    // Solo se acepta desde el puente que corre en imprentacordova.net.
    const url = (sender && sender.url) || '';
    if (!/^https:\/\/(www\.)?imprentacordova\.net\//.test(url)) return;
    if (request.token) {
      chrome.storage.session.set({ cordova_session: { token: request.token, nombre: request.nombre || '' } });
    } else {
      chrome.storage.session.remove('cordova_session');
    }
    return;
  }
  if (request.action === "refreshVitrinaBadge") {
    actualizarBadgeRetiros();
    return;
  }
  if (request.action === "openRegistry") {
    chrome.storage.local.get(['cordovaOpenWebDirect'], (res) => {
      if (res.cordovaOpenWebDirect) {
        chrome.tabs.create({ url: 'https://www.imprentacordova.net/#/nuevo' });
      } else {
        chrome.tabs.create({ url: chrome.runtime.getURL('registro.html') });
      }
    });
    return;
  }
  if (request.action === "launchSriSolicitud") {
    // La app web (Paso 2) pidió lanzar la solicitud SRI con el documento y la
    // cantidad ya configurados. Guardamos el payload y abrimos el portal.
    // Solo desde el panel de la imprenta y con datos de forma válida.
    if (!self.CordovaSeguridad.esDelPanel(sender && sender.url)) return;
    const p = self.CordovaSeguridad.limpiarLanzamiento(request.payload);
    if (!p) return;
    const payload = {
      ...p,
      originTabId: sender.tab ? sender.tab.id : null,
      createdAt: Date.now(),
    };
    chrome.storage.local.set({
      cordova_launch_payload: payload,
      cordova_origin_tab: payload.originTabId,
      cordovaBlocks: payload.blocks || 100,
      cordovaDocType: String(payload.docType || '1'),
      cordova_suggested: true,
      cordova_est_selected: false,
      // El modo (asistido/automático) lo elige el operador; no se fuerza acá.
      cordovaClientRuc: payload.ruc || '',
      cordovaClientName: (payload.name || '').toUpperCase(),
      cordovaDireccion: payload.direccion || '',
    }, () => {
      chrome.tabs.create({
        url: 'https://srienlinea.sri.gob.ec/facturacion-internet/preimpresos/inicio-contribuyente.jspa',
      });
    });
    return;
  }

  if (request.action === "sriSolicitudResult") {
    // El content script del SRI terminó: devolvemos los datos a la pestaña web
    // que originó la solicitud (el bridge los reenvía a la página) y la traemos
    // al frente, así el operador vuelve solo a Nueva Orden.
    const tabId = request.tabId;
    if (tabId) {
      chrome.tabs.sendMessage(tabId, { action: 'sriSolicitudResult', data: request.data || {} })
        .catch(() => { /* la pestaña pudo cerrarse */ });
      chrome.tabs.update(tabId, { active: true }, (tab) => {
        if (chrome.runtime.lastError || !tab) return;
        chrome.windows.update(tab.windowId, { focused: true });
      });
    }
    return;
  }

  if (request.action === "abrirPanelOrden") {
    // Fin de la solicitud: abrir la orden en el panel para confirmarla. Solo desde
    // el portal del SRI y solo hacia la pantalla de una orden del panel.
    const desdeSri = /^https:\/\/srienlinea\.sri\.gob\.ec\//.test((sender && sender.url) || '');
    const url = String(request.url || '');
    if (desdeSri && /^https:\/\/www\.imprentacordova\.net\/#\/trabajos\/[A-Za-z0-9-]{1,64}\?confirmar=sri$/.test(url)) {
      chrome.tabs.create({ url, active: true });
    }
    return;
  }

  if (request.action === "sriAceptadaResult") {
    // La imprenta aceptó la solicitud: avisar a las pestañas web abiertas
    // (imprentacordova.net) para pasar la orden a "En Diseño".
    chrome.tabs.query(
      { url: ['https://www.imprentacordova.net/*', 'https://imprentacordova.net/*'] },
      (tabs) => {
        (tabs || []).forEach(t => {
          chrome.tabs.sendMessage(t.id, { action: 'sriAceptadaResult', data: request.data || {} })
            .catch(() => { /* pestaña cerrada */ });
        });
      },
    );
    return;
  }

  // Solo el content script del portal del SRI puede pedir llamar funciones del portal.
  if (request.action === "callFunction" && sender.tab && self.CordovaSeguridad.esDelSri(sender.url)) {
    chrome.scripting.executeScript({
      target: { tabId: sender.tab.id },
      world: "MAIN",
      args: [request.funcName, self.CordovaSeguridad.IMPRENTA.ruc, self.CordovaSeguridad.IMPRENTA.codigo],
      func: (fnName, rucImprenta, codigoImprenta) => {
        // Los diálogos se anulan SOLO mientras dura esta llamada y se restauran
        // en el finally. Antes quedaban anulados para toda la vida de la página:
        // después de automatizar un paso, el portal seguía auto-aceptando todo
        // lo que el operador tocara a mano.
        const alertNativo = window.alert;
        const confirmNativo = window.confirm;
        try {
          window.alert = function(){};
          window.confirm = function(){ return true; };

          if (fnName === 'siguientePaso' && typeof siguientePaso === 'function') {
            const param = document.body.getAttribute('data-cordova-param');
            if (param) {
              siguientePaso(param);
              document.body.removeAttribute('data-cordova-param');
            } else {
              siguientePaso();
            }
          } else if (fnName === 'nextPage' && typeof nextPage === 'function') {
            nextPage();
          } else if (fnName === 'buscarPorCodigo') {
            // ATOMIC: según el método (código/RUC), marcar el radio, habilitar,
            // escribir el valor y enviar el formulario en el MISMO tick.
            const metodo = document.body.getAttribute('data-cordova-metodo') || 'codigo';
            const form = document.forma || document.forms[0];
            const cont = form || document;
            const radios = Array.from(cont.querySelectorAll('input[name="FR"]'));
            const radio = metodo === 'ruc'
              ? (radios.find(r => r.value === '0') || radios[0])
              : (radios.find(r => r.value === '1') || radios.find(r => r.value !== '0'));
            const nombreInput = metodo === 'ruc' ? 'ruc' : 'numero';
            const valor = metodo === 'ruc' ? rucImprenta : codigoImprenta;

            if (radio) {
              radio.checked = true;
              try { if (typeof habilitar === 'function') habilitar(radio); } catch (e) { }
              const input = cont.querySelector(`input[name="${nombreInput}"]`) || document.querySelector(`input[name="${nombreInput}"]`);
              if (input) {
                input.disabled = false;
                input.value = valor;
                try {
                  input.dispatchEvent(new Event('input', { bubbles: true }));
                  input.dispatchEvent(new Event('change', { bubbles: true }));
                } catch (e) { }
              }
            }

            // Enviar directo (equivale al botón Buscar). Se evita nextPage() porque
            // otras extensiones / alertas / CSP pueden bloquearlo.
            try {
              if (form) {
                if (form.accion) form.accion.value = 'siguiente';
                form.submit();
              } else if (typeof nextPage === 'function') {
                nextPage();
              }
            } catch (e) {
              console.error('Cordova Ext: error al enviar búsqueda', e);
            }
          } else if (fnName === 'habilitar') {
            // El content script deja el value del radio elegido en data-cordova-radio.
            const val = document.body.getAttribute('data-cordova-radio');
            const radios = Array.from(document.querySelectorAll('input[type="radio"][name="FR"]'));
            let radio = val !== null ? radios.find(r => r.value === val) : null;
            if (!radio) radio = radios.find(r => r.value === '1' || r.value === '2');
            if (!radio) radio = radios.find(r => r.value !== '0') || radios[0];
            if (typeof habilitar === 'function' && radio) habilitar(radio);
          } else if (fnName === 'bypassAlertsAndNext') {
             if (typeof siguientePaso === 'function') siguientePaso();
             else if(document.forms.length > 0) document.forms[0].submit();
          } else {
             if (document.forms.length > 0) {
                 document.forms[0].submit();
             }
          }
        } catch(e) {
          console.error("Cordova Ext: Main world error", e);
        } finally {
          // Un tick después: el submit/navegación en curso puede disparar su
          // propio confirm() y ese todavía corresponde a la automatización.
          setTimeout(() => {
            window.alert = alertNativo;
            window.confirm = confirmNativo;
          }, 1500);
        }
      }
    });
  }
});

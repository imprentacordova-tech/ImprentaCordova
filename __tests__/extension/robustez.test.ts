/**
 * Extensión robusta (v3.4.0): cuando un paso no encuentra lo que espera en el SRI,
 * avisa con «Reintentar paso» en vez de quedarse callada; mensajes claros si el
 * servidor rechaza la orden; la web avisa si la extensión instalada es vieja.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { extensionDesactualizada, avisoActualizarExtension, VERSION_EXTENSION_PUBLICADA } from '../../services/versionExtension';

const BASE = join(__dirname, '../../sri-chrome-extension/Solicitador de documentos/Extension_Imprenta_Cordova');
const content = readFileSync(join(BASE, 'content/content.js'), 'utf8');

let mensajeConexion: (s?: number) => string;
beforeAll(async () => {
  await import('../../sri-chrome-extension/Solicitador de documentos/Extension_Imprenta_Cordova/seguridad.js');
  mensajeConexion = (globalThis as unknown as { CordovaSeguridad: { mensajeConexion: typeof mensajeConexion } }).CordovaSeguridad.mensajeConexion;
});

describe('mensajeConexion', () => {
  it('explica cada rechazo del servidor en criollo', () => {
    expect(mensajeConexion(401)).toMatch(/Sin sesión/);
    expect(mensajeConexion(403)).toMatch(/permiso/);
    expect(mensajeConexion(426)).toMatch(/desactualizada/);
    expect(mensajeConexion(0)).toMatch(/No hubo respuesta/);
    expect(mensajeConexion(408)).toMatch(/No hubo respuesta/);
    expect(mensajeConexion(500)).toMatch(/no aceptó/);
    expect(mensajeConexion(undefined)).toMatch(/no aceptó/);
  });
});

describe('versión de la extensión', () => {
  it('compara mayor.menor.parche', () => {
    expect(extensionDesactualizada('3.2.0', '3.4.0')).toBe(true);
    expect(extensionDesactualizada('3.4.0', '3.4.0')).toBe(false);
    expect(extensionDesactualizada('3.10.0', '3.4.0')).toBe(false);
    expect(extensionDesactualizada('2.9.9', '3.0.0')).toBe(true);
    expect(extensionDesactualizada(null, '3.4.0')).toBe(false);
  });

  it('la versión publicada sale del manifest y el aviso dice cómo actualizar', () => {
    const m = JSON.parse(readFileSync(join(BASE, 'manifest.json'), 'utf8'));
    expect(VERSION_EXTENSION_PUBLICADA).toBe(m.version);
    expect(avisoActualizarExtension('3.0.0')).toMatch(/Descargar Extensión/);
  });
});

describe('candados: ningún paso falla en silencio', () => {
  it('cada paso del recorrido avisa si no encuentra su pantalla', () => {
    for (const paso of ['elegir establecimiento', 'llenar cantidades', 'confirmar cantidades', 'aceptar secuencias', 'buscar la imprenta', 'elegir Imprenta Córdova']) {
      expect(content).toContain(`avisarPasoFallido('${paso}'`);
    }
  });

  it('el aviso ofrece «Reintentar paso» y frena la automatización', () => {
    const f = content.slice(content.indexOf('function avisarPasoFallido'), content.indexOf('function avisarPasoFallido') + 1200);
    expect(f).toMatch(/desactivarAutomatizacion\(\)/);
    expect(f).toMatch(/textoBoton: 'Reintentar paso'/);
    expect(f).toMatch(/onContinuar: \(\) => arrancarPaso\(\)/);
  });

  it('el panel flotante tiene «Reintentar paso», pero no en la pantalla final', () => {
    expect(content).toMatch(/enCurso && !esPantallaFinal\(url\) \? '<button class="cordova-pill-btn" id="cdv-reintentar"/);
    expect(content).toMatch(/reintentarBtn\.addEventListener\('click'[\s\S]{0,120}arrancarPaso\(\)/);
  });

  it('el error al registrar usa el mensaje según el servidor y se avisa si no hay sesión', () => {
    expect(content).toMatch(/mensajeConexion\(ultimoErrorSync \? ultimoErrorSync\.status : undefined\)/);
    expect(content).toMatch(/avisarSiNoHaySesion\(\);/);
  });
});

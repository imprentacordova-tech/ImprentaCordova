/**
 * Candados del "modo profesional" de la extensión: el operador reportó que la extensión
 * corría sola y llegó a mandar una solicitud al SRI. Estos tests leen el código fuente
 * (content.js es un script de página, no un módulo) y fallan si vuelve ese comportamiento.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = join(__dirname, '../../sri-chrome-extension/Solicitador de documentos/Extension_Imprenta_Cordova');
const leer = (f: string) => readFileSync(join(BASE, f), 'utf8');
const content = leer('content/content.js');

describe('extensión: nada se envía al SRI sin el operador', () => {
  it('el modo automático NO viene encendido de fábrica', () => {
    expect(content).not.toMatch(/cordovaAutoPilot\s*!==\s*undefined\s*\?\s*config\.cordovaAutoPilot\s*:\s*true/);
    expect(leer('popup/popup.js')).not.toMatch(/set\(\{\s*cordovaAutoPilot:\s*true\s*\}\)/);
    expect(leer('background.js')).not.toMatch(/cordovaAutoPilot:\s*true/);
  });

  it('sin una solicitud iniciada por el operador, el flujo no toca el portal', () => {
    expect(content).toContain("if (config.cordova_suggested !== true) return;");
  });

  it('el modo asistido espera el botón (ya no avanza solo con setTimeout)', () => {
    expect(content).not.toMatch(/if \(onConfirm\) setTimeout\(\(\) => onConfirm\(\), 350\)/);
    expect(content).toMatch(/mostrarPasoConfirmable\(\{ titulo: title/);
  });

  it('elegir una cantidad no arranca la solicitud', () => {
    expect(content).toMatch(/elegirCantidad\(val\)/);
    expect(content).not.toMatch(/data-val'\), 10\);\s*startAutomation\(val\)/);
  });

  it('el envío final (elegir la imprenta) siempre pasa por confirmarEnvioFinal', () => {
    const i = content.indexOf('// Paso 6');
    expect(i).toBeGreaterThan(0);
    const bloque = content.slice(i, content.indexOf('// Paso 7', i));
    expect(bloque).toContain('confirmarEnvioFinal(');
    expect(bloque.indexOf('confirmarEnvioFinal(')).toBeLessThan(bloque.indexOf('postFormNavegando('));
    expect(bloque).not.toMatch(/\}, autoPilot\);\s*return true;/);
  });

  it('la tarjeta de confirmación no inyecta HTML (textContent) y evita el doble envío', () => {
    const i = content.indexOf('function mostrarPasoConfirmable');
    const fn = content.slice(i, content.indexOf('function detenerSolicitud', i));
    expect(fn).not.toContain('innerHTML');
    expect(fn).toContain('if (usado) return;');
  });
});

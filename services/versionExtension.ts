/**
 * Versión de la extensión de Chrome que publica el panel (la del zip descargable).
 * El puente de la extensión se anuncia con su versión: si es más vieja, la web avisa.
 */
import manifestExtension from '../sri-chrome-extension/Solicitador de documentos/Extension_Imprenta_Cordova/manifest.json';

export const VERSION_EXTENSION_PUBLICADA: string = manifestExtension.version;

const partes = (v: string) => String(v || '').split('.').map(n => parseInt(n, 10) || 0);

/** true si `instalada` es anterior a `publicada` (compara mayor.menor.parche). */
export function extensionDesactualizada(instalada: string | null | undefined, publicada: string = VERSION_EXTENSION_PUBLICADA): boolean {
    if (!instalada) return false; // sin dato no se molesta: puede ser un puente viejo sin versión
    const a = partes(instalada);
    const b = partes(publicada);
    for (let i = 0; i < 3; i++) {
        if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) < (b[i] || 0);
    }
    return false;
}

export const avisoActualizarExtension = (instalada: string) =>
    `Tenés la extensión v${instalada} y ya salió la v${VERSION_EXTENSION_PUBLICADA}. ` +
    'Descargala desde el menú Sistema → Descargar Extensión, quitá la vieja en chrome://extensions y cargá la nueva.';

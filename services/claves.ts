/**
 * Contraseñas cifradas con PBKDF2-SHA256 (WebCrypto). Mismo formato que el servidor
 * (cordova-sri-backend/claves.js): `pbkdf2$<iteraciones>$<sal b64>$<hash b64>`.
 * Se usa mientras el panel todavía guarda usuarios sin pasar por el servidor (antes
 * del corte) y en el login de respaldo, para no volver a guardar claves en texto plano.
 */

const PREFIJO = 'pbkdf2$';
export const ITERACIONES = 210000;

const aB64 = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));
const deB64 = (b64: string): Uint8Array => Uint8Array.from(atob(b64), c => c.charCodeAt(0));

const derivar = async (plana: string, sal: Uint8Array, iteraciones: number): Promise<Uint8Array> => {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(plana), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal as BufferSource, iterations: iteraciones }, base, 256);
    return new Uint8Array(bits);
};

export const esCifrada = (guardada: unknown): boolean => typeof guardada === 'string' && guardada.startsWith(PREFIJO);

export async function cifrarClave(plana: string, iteraciones = ITERACIONES): Promise<string> {
    const sal = crypto.getRandomValues(new Uint8Array(16));
    const hash = await derivar(plana, sal, iteraciones);
    return `${PREFIJO}${iteraciones}$${aB64(sal)}$${aB64(hash)}`;
}

/** true si `ingresada` corresponde a `guardada` (cifrada o, en filas viejas, texto plano). */
export async function verificarClave(guardada: string | null | undefined, ingresada: string): Promise<boolean> {
    if (!guardada) return false;
    if (!esCifrada(guardada)) return guardada === ingresada;
    const partes = guardada.split('$');
    if (partes.length !== 4) return false;
    const iteraciones = Number(partes[1]);
    if (!Number.isInteger(iteraciones) || iteraciones < 1000 || iteraciones > 5000000) return false;
    try {
        const sal = deB64(partes[2]);
        const esperado = deB64(partes[3]);
        if (!sal.length || esperado.length !== 32) return false;
        const calculado = await derivar(ingresada, sal, iteraciones);
        let dif = 0;
        for (let i = 0; i < 32; i++) dif |= calculado[i] ^ esperado[i];
        return dif === 0;
    } catch {
        return false;
    }
}

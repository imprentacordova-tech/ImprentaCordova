/**
 * Avisos propios del sistema (reemplazan a `alert()` del navegador).
 *
 * Se pueden llamar desde cualquier lado, sin hooks:
 *   avisar.error('No se pudo guardar.');
 *   avisar.exito('Orden guardada.');
 *   avisar.info('El cliente no tiene celular.');
 *
 * `<Avisos />` (components/ui/Avisos.tsx) los dibuja; está montado una vez en App.
 */
export type TipoAviso = 'exito' | 'error' | 'info';

export interface Aviso {
    id: number;
    tipo: TipoAviso;
    texto: string;
}

type Oyente = (avisos: Aviso[]) => void;

const DURACION_MS: Record<TipoAviso, number> = { exito: 3500, info: 5000, error: 7000 };
const MAXIMO_EN_PANTALLA = 4;

let lista: Aviso[] = [];
let siguienteId = 1;
const oyentes = new Set<Oyente>();
const relojes = new Map<number, ReturnType<typeof setTimeout>>();

const emitir = () => { const copia = [...lista]; oyentes.forEach(o => o(copia)); };

export function cerrarAviso(id: number): void {
    const reloj = relojes.get(id);
    if (reloj) clearTimeout(reloj);
    relojes.delete(id);
    const antes = lista.length;
    lista = lista.filter(a => a.id !== id);
    if (lista.length !== antes) emitir();
}

function mostrar(tipo: TipoAviso, texto: string): number {
    const limpio = String(texto ?? '').trim() || (tipo === 'error' ? 'Algo salió mal.' : '');
    if (!limpio) return 0;
    // Si el mismo aviso ya está en pantalla, no se apila de nuevo.
    const repetido = lista.find(a => a.tipo === tipo && a.texto === limpio);
    if (repetido) return repetido.id;

    const aviso: Aviso = { id: siguienteId++, tipo, texto: limpio };
    lista = [...lista, aviso];
    while (lista.length > MAXIMO_EN_PANTALLA) cerrarAviso(lista[0].id);
    relojes.set(aviso.id, setTimeout(() => cerrarAviso(aviso.id), DURACION_MS[tipo]));
    emitir();
    return aviso.id;
}

/** Texto legible de un error cualquiera (Error, objeto de Supabase o string). */
export function textoDeError(err: unknown, porDefecto = 'Algo salió mal.'): string {
    if (!err) return porDefecto;
    if (typeof err === 'string') return err;
    if (err instanceof Error && err.message) return err.message;
    const msg = (err as { message?: unknown }).message;
    return typeof msg === 'string' && msg ? msg : porDefecto;
}

export const avisar = {
    exito: (texto: string) => mostrar('exito', texto),
    error: (texto: string) => mostrar('error', texto),
    info: (texto: string) => mostrar('info', texto),
};

export function suscribirAvisos(oyente: Oyente): () => void {
    oyentes.add(oyente);
    oyente([...lista]);
    return () => { oyentes.delete(oyente); };
}

// ── Confirmaciones (reemplazan a `window.confirm()`) ─────────────────────
export interface Confirmacion {
    texto: string;
    textoAceptar: string;
    peligro: boolean;
}

type OyenteConfirmacion = (c: Confirmacion | null) => void;

let confirmacionActual: { datos: Confirmacion; resolver: (ok: boolean) => void } | null = null;
const oyentesConfirmacion = new Set<OyenteConfirmacion>();
const emitirConfirmacion = () => oyentesConfirmacion.forEach(o => o(confirmacionActual ? confirmacionActual.datos : null));

/**
 * Pregunta "¿seguro?" con una ventana propia. Devuelve true si el usuario acepta.
 *   if (!(await confirmar('¿Eliminar este producto?', { peligro: true }))) return;
 */
export function confirmar(texto: string, opciones: { textoAceptar?: string; peligro?: boolean } = {}): Promise<boolean> {
    // Si había otra pregunta abierta, se toma como cancelada.
    if (confirmacionActual) confirmacionActual.resolver(false);
    return new Promise<boolean>(resolver => {
        confirmacionActual = {
            datos: { texto, textoAceptar: opciones.textoAceptar || 'Aceptar', peligro: !!opciones.peligro },
            resolver,
        };
        emitirConfirmacion();
    });
}

/** Lo llama la ventana al tocar Aceptar o Cancelar. */
export function responderConfirmacion(ok: boolean): void {
    const actual = confirmacionActual;
    confirmacionActual = null;
    emitirConfirmacion();
    if (actual) actual.resolver(ok);
}

export function suscribirConfirmacion(oyente: OyenteConfirmacion): () => void {
    oyentesConfirmacion.add(oyente);
    oyente(confirmacionActual ? confirmacionActual.datos : null);
    return () => { oyentesConfirmacion.delete(oyente); };
}

/** Solo para pruebas: deja la cola vacía. */
export function _reiniciarAvisos(): void {
    relojes.forEach(r => clearTimeout(r));
    relojes.clear();
    lista = [];
    emitir();
    if (confirmacionActual) responderConfirmacion(false);
}

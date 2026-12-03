/**
 * Achica fotos del celular antes de subirlas (una foto de 4-8 MB queda en ~200-400 KB).
 * Tiene pruebas en `__tests__/imagen.test.ts`.
 */

/** Medidas finales manteniendo la proporción: el lado más largo queda en `maximo` (nunca agranda). */
export function medidasReducidas(ancho: number, alto: number, maximo = 1600): { ancho: number; alto: number } {
    if (!(ancho > 0) || !(alto > 0)) return { ancho: 0, alto: 0 };
    const escala = Math.min(1, maximo / Math.max(ancho, alto));
    return { ancho: Math.round(ancho * escala), alto: Math.round(alto * escala) };
}

const cargarImagen = (file: File) => new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('El archivo no es una imagen válida.')); };
    img.src = url;
});

/**
 * Devuelve la foto como JPEG de lado máximo `maximo`. Si el navegador no puede
 * (formato raro, sin canvas), devuelve el archivo original para no frenar al operador.
 */
export async function reducirImagen(file: File, maximo = 1600, calidad = 0.8): Promise<File> {
    if (!file.type.startsWith('image/')) throw new Error('El archivo no es una imagen.');
    try {
        const img = await cargarImagen(file);
        const { ancho, alto } = medidasReducidas(img.naturalWidth, img.naturalHeight, maximo);
        const canvas = document.createElement('canvas');
        canvas.width = ancho;
        canvas.height = alto;
        const ctx = canvas.getContext('2d');
        if (!ctx || !ancho) return file;
        ctx.drawImage(img, 0, 0, ancho, alto);
        const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/jpeg', calidad));
        if (!blob || blob.size >= file.size) return file;
        return new File([blob], 'foto.jpg', { type: 'image/jpeg' });
    } catch {
        return file;
    }
}

/** Convierte un archivo a data URL (plan B cuando Storage no responde). */
export const aDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error || new Error('No se pudo leer la foto.'));
    reader.readAsDataURL(file);
});

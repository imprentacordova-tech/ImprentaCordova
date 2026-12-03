import React from 'react';
import { Link } from 'react-router-dom';
import { WhatsAppIcon, Phone } from '../Icons';
import { NEGOCIO, enlaceWhatsApp } from '../../services/negocio';

/**
 * Barra fija abajo en el celular (oculta en pantallas grandes).
 * La acción principal es «Pedir en línea» (formulario propio, queda registrado
 * en Solicitudes Web); WhatsApp y llamada quedan como atajos.
 */
export const BarraMovilPedido: React.FC<{ mensajeWhatsApp?: string }> = ({
    mensajeWhatsApp = 'Hola Imprenta Córdova, quiero cotizar la impresión de mis documentos. Mi RUC es:',
}) => (
    <>
        <div className="md:hidden h-20" aria-hidden="true" />
        <nav
            aria-label="Pedir en línea"
            className="md:hidden fixed bottom-0 left-0 right-0 z-50 p-3 bg-white/95 backdrop-blur-xl border-t border-hairline/90 shadow-2xl flex items-center gap-2"
            style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
        >
            <Link
                to="/solicitar"
                className="flex-1 flex items-center justify-center gap-2 py-3.5 px-4 bg-royal text-white rounded-2xl font-bold text-xs uppercase tracking-wider shadow-lg shadow-royal/30 active:scale-95 transition-transform"
            >
                Pedir en línea
            </Link>
            <a
                href={enlaceWhatsApp(mensajeWhatsApp)}
                target="_blank"
                rel="noreferrer"
                aria-label="Escribir por WhatsApp"
                className="w-12 h-12 rounded-2xl bg-success-dot text-white flex items-center justify-center active:scale-95 transition-transform flex-shrink-0"
            >
                <WhatsAppIcon className="w-5 h-5" />
            </a>
            <a
                href={`tel:${NEGOCIO.telefonoE164}`}
                aria-label="Llamar al taller"
                className="w-12 h-12 rounded-2xl bg-soft border border-hairline flex items-center justify-center text-ink active:scale-95 transition-transform flex-shrink-0"
            >
                <Phone className="w-5 h-5" />
            </a>
        </nav>
    </>
);

export default BarraMovilPedido;

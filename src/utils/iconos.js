// src/utils/iconos.js
//
// Íconos de lucide como texto SVG, para los marcadores de Leaflet (L.divIcon
// necesita HTML en texto). Antes se usaba renderToString de react-dom/server,
// que agregaba ~200 KB a la app solo para esto.

import { __iconNode as busFront } from "lucide-react/dist/esm/icons/bus-front.mjs";
import { __iconNode as user } from "lucide-react/dist/esm/icons/user.mjs";
import { __iconNode as mapPin } from "lucide-react/dist/esm/icons/map-pin.mjs";
import { __iconNode as circleDot } from "lucide-react/dist/esm/icons/circle-dot.mjs";

export const ICONOS = { busFront, user, mapPin, circleDot };

const escapar = (valor) => String(valor).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/**
 * Devuelve el SVG de un ícono de lucide como texto.
 * @param {Array} icono  Uno de ICONOS
 */
export const svgIcono = (icono, { size = 20, strokeWidth = 2 } = {}) => {
    const hijos = icono
        .map(([etiqueta, atributos]) => {
            const attrs = Object.entries(atributos)
                .filter(([nombre]) => nombre !== "key")
                .map(([nombre, valor]) => `${nombre}="${escapar(valor)}"`)
                .join(" ");
            return `<${etiqueta} ${attrs}/>`;
        })
        .join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${hijos}</svg>`;
};

// src/utils/radar.js

import { rutaPasaCerca } from "./geo.js";

/**
 * Radar: devuelve los IDs de las líneas cuyo recorrido (ida o vuelta) pasa a
 * menos de `radioMetros` del punto [lat, lng].
 */
export const calcularRutasCercanas = (coordenadasCentro, rutas, radioMetros = 600) => {
    if (!coordenadasCentro || !rutas?.length) return [];

    return rutas
        .filter(
            (ruta) =>
                rutaPasaCerca(coordenadasCentro, ruta.ida?.coordenadas, radioMetros) ||
                rutaPasaCerca(coordenadasCentro, ruta.vuelta?.coordenadas, radioMetros)
        )
        .map((ruta) => ruta.id);
};

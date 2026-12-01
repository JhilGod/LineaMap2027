// src/utils/radar.js

import * as turf from '@turf/turf';

/**
 * @backend-dev 
 * Radar Inteligente en el frontend.
 * Dibuja un círculo invisible y detecta qué rutas lo atraviesan.
 */
export const calcularRutasCercanas = (coordenadasCentro, rutas, radioMetros = 600) => {
    if (!coordenadasCentro || !rutas || rutas.length === 0) return [];

    try {
        // [lat, lng] -> [lng, lat] para respetar el estándar GeoJSON de Turf
        const pt = turf.point([coordenadasCentro[1], coordenadasCentro[0]]);
        const circuloRadar = turf.circle(pt, radioMetros / 1000, { units: 'kilometers', steps: 32 });

        const rutasCercanasIds = [];

        rutas.forEach(ruta => {
            let pasaCerca = false;

            try {
                if (ruta.ida?.coordenadas && ruta.ida.coordenadas.length > 1) {
                    const coordsIda = ruta.ida.coordenadas.map(c => [c[1], c[0]]);
                    const lineaIda = turf.lineString(coordsIda);
                    if (turf.booleanIntersects(circuloRadar, lineaIda)) pasaCerca = true;
                }

                if (!pasaCerca && ruta.vuelta?.coordenadas && ruta.vuelta.coordenadas.length > 1) {
                    const coordsVuelta = ruta.vuelta.coordenadas.map(c => [c[1], c[0]]);
                    const lineaVuelta = turf.lineString(coordsVuelta);
                    if (turf.booleanIntersects(circuloRadar, lineaVuelta)) pasaCerca = true;
                }
            } catch (err) {
                console.warn(`Línea con geometría inválida ignorada: ${ruta.nombre}`);
            }

            if (pasaCerca) {
                rutasCercanasIds.push(ruta.id);
            }
        });

        return rutasCercanasIds;
    } catch (error) {
        console.error("Error fatal en el cálculo del radar:", error);
        return [];
    }
};
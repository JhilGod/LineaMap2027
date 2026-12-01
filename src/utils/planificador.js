// src/utils/planificador.js
//
// Planificador de viajes: dado un origen y un destino, busca qué líneas y en
// qué sentido (ida o vuelta) llevan de uno al otro sin transbordo.
//
// A diferencia del "radar" (que solo revisa si la línea pasa cerca), aquí se
// respeta el SENTIDO del recorrido: el punto donde te subes tiene que estar
// antes que el punto donde te bajas. Así no se recomienda tomar un colectivo
// que va en la dirección contraria.
//
// Las distancias se calculan con una proyección plana local, que a escala de
// una ciudad tiene un error menor a 1%.

const METROS_POR_GRADO_LAT = 110_540;
const METROS_POR_GRADO_LNG_ECUADOR = 111_320;

/** Crea una función que convierte [lat, lng] a metros {x, y} cerca de latRef. */
const crearProyeccion = (latRef) => {
    const cos = Math.cos((latRef * Math.PI) / 180);
    return ([lat, lng]) => ({
        x: lng * METROS_POR_GRADO_LNG_ECUADOR * cos,
        y: lat * METROS_POR_GRADO_LAT,
    });
};

/**
 * Recorre una ruta y devuelve todos los lugares donde pasa a menos de
 * `radio` metros del punto. Para cada tramo de la ruta guarda:
 *   - caminar: metros desde el punto hasta la ruta
 *   - avance:  metros recorridos desde el inicio de la ruta hasta ese lugar
 *   - punto:   [lat, lng] del lugar en la ruta
 */
const pasosCercanos = (rutaXY, ruta, puntoXY, radio) => {
    const resultado = [];
    let avance = 0;

    for (let i = 0; i < rutaXY.length - 1; i++) {
        const a = rutaXY[i];
        const b = rutaXY[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const largo2 = dx * dx + dy * dy;
        const largo = Math.sqrt(largo2);

        // Proyección del punto sobre el tramo, limitada a [0, 1]
        let t = largo2 === 0 ? 0 : ((puntoXY.x - a.x) * dx + (puntoXY.y - a.y) * dy) / largo2;
        t = Math.max(0, Math.min(1, t));

        const px = a.x + t * dx;
        const py = a.y + t * dy;
        const caminar = Math.hypot(puntoXY.x - px, puntoXY.y - py);

        if (caminar <= radio) {
            const [lat1, lng1] = ruta[i];
            const [lat2, lng2] = ruta[i + 1];
            resultado.push({
                caminar,
                avance: avance + t * largo,
                punto: [lat1 + t * (lat2 - lat1), lng1 + t * (lng2 - lng1)],
            });
        }
        avance += largo;
    }
    return resultado;
};

/**
 * Evalúa un tramo (ida o vuelta) de una línea. Devuelve la mejor forma de
 * usarlo para ir de origen a destino, o null si no sirve.
 */
const evaluarTramo = (coordenadas, origen, destino, radio, proyectar) => {
    if (!coordenadas || coordenadas.length < 2) return null;

    const rutaXY = coordenadas.map(proyectar);
    const subidas = pasosCercanos(rutaXY, coordenadas, proyectar(origen), radio);
    if (subidas.length === 0) return null;
    const bajadas = pasosCercanos(rutaXY, coordenadas, proyectar(destino), radio);
    if (bajadas.length === 0) return null;

    let mejor = null;
    for (const s of subidas) {
        for (const b of bajadas) {
            const viaje = b.avance - s.avance;
            if (viaje <= 0) continue; // va en sentido contrario
            // Lo que más molesta es caminar; el viaje en colectivo pesa menos.
            const costo = s.caminar + b.caminar + viaje * 0.1;
            if (!mejor || costo < mejor.costo) {
                mejor = {
                    costo,
                    caminarOrigen: Math.round(s.caminar),
                    caminarDestino: Math.round(b.caminar),
                    distanciaViaje: Math.round(viaje),
                    puntoSubida: s.punto,
                    puntoBajada: b.punto,
                };
            }
        }
    }
    return mejor;
};

/**
 * Busca las líneas que llevan de `origen` a `destino` ([lat, lng]).
 *
 * @param {[number, number]} origen
 * @param {[number, number]} destino
 * @param {Array} lineas  Líneas normalizadas (ver utils/formatos.js)
 * @param {number} radio  Máximo de metros a caminar en cada extremo
 * @returns {Array} Opciones ordenadas de mejor a peor:
 *   { lineaId, direccion: "ida"|"vuelta", caminarOrigen, caminarDestino,
 *     distanciaViaje, puntoSubida, puntoBajada }
 */
export const planificarViaje = (origen, destino, lineas, radio = 600) => {
    if (!origen || !destino || !lineas?.length) return [];

    const proyectar = crearProyeccion((origen[0] + destino[0]) / 2);
    const opciones = [];

    for (const linea of lineas) {
        let mejorDeLinea = null;
        for (const direccion of ["ida", "vuelta"]) {
            const opcion = evaluarTramo(linea[direccion]?.coordenadas, origen, destino, radio, proyectar);
            if (opcion && (!mejorDeLinea || opcion.costo < mejorDeLinea.costo)) {
                mejorDeLinea = { ...opcion, lineaId: linea.id, direccion };
            }
        }
        if (mejorDeLinea) opciones.push(mejorDeLinea);
    }

    return opciones
        .sort((a, b) => a.costo - b.costo)
        .map((opcion) => {
            const resultado = { ...opcion };
            delete resultado.costo;
            return resultado;
        });
};

/** Formatea metros como "350 m" o "2,4 km". */
export const formatearDistancia = (metros, locale = "es") => {
    if (metros < 1000) return `${Math.round(metros / 10) * 10} m`;
    return `${(metros / 1000).toLocaleString(locale, { maximumFractionDigits: 1 })} km`;
};

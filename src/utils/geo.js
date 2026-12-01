// src/utils/geo.js
//
// Cálculos geográficos simples para distancias dentro de una ciudad.
// Se usa una proyección plana local: a escala de una ciudad el error es menor
// a 1% y es mucho más liviano que una librería geográfica completa.

const METROS_POR_GRADO_LAT = 110_540;
const METROS_POR_GRADO_LNG_ECUADOR = 111_320;

/** Crea una función que convierte [lat, lng] a metros {x, y} cerca de latRef. */
export const crearProyeccion = (latRef) => {
    const cos = Math.cos((latRef * Math.PI) / 180);
    return ([lat, lng]) => ({
        x: lng * METROS_POR_GRADO_LNG_ECUADOR * cos,
        y: lat * METROS_POR_GRADO_LAT,
    });
};

/**
 * Proyecta el punto p sobre el segmento a-b (todos en metros).
 * Devuelve { t, distancia }: t en [0, 1] indica dónde cae sobre el segmento.
 */
export const proyectarEnSegmento = (p, a, b) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const largo2 = dx * dx + dy * dy;
    let t = largo2 === 0 ? 0 : ((p.x - a.x) * dx + (p.y - a.y) * dy) / largo2;
    t = Math.max(0, Math.min(1, t));
    return { t, distancia: Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy)) };
};

/**
 * true si la ruta ([[lat, lng], ...]) pasa a `radio` metros o menos del punto.
 */
export const rutaPasaCerca = (punto, ruta, radio) => {
    if (!ruta || ruta.length < 2) return false;
    const proyectar = crearProyeccion(punto[0]);
    const p = proyectar(punto);
    let anterior = proyectar(ruta[0]);
    for (let i = 1; i < ruta.length; i++) {
        const actual = proyectar(ruta[i]);
        if (proyectarEnSegmento(p, anterior, actual).distancia <= radio) return true;
        anterior = actual;
    }
    return false;
};

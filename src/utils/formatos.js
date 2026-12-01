// src/utils/formatos.js
//
// Funciones puras (sin Firebase ni React) para leer y escribir los datos de
// Firestore en un formato único. Las usa la app y también el script
// scripts/normalizar-firestore.mjs, por eso no deben importar nada del navegador.
//
// FORMATO OFICIAL EN FIRESTORE
//   lineas/{id}
//     nombre:       string
//     tarifaDia:    number
//     tarifaNoche:  number
//     color_ida:    string  (#rrggbb)
//     color_vuelta: string  (#rrggbb)
//     ruta_ida:     [{ lat: number, lng: number }, ...]
//     ruta_vuelta:  [{ lat: number, lng: number }, ...]
//
//   paraderos/{id}
//     nombre:      string
//     direccion:   string
//     imagen:      string (URL, opcional)
//     coordenadas: GeoPoint
//
// Firestore NO permite arreglos dentro de arreglos ([[lat, lng], ...]), por eso
// cada punto de una ruta se guarda como objeto { lat, lng }.
//
// DENTRO DE LA APP las rutas se usan como [[lat, lng], ...], que es lo que
// esperan Leaflet y el resto de los componentes.

/**
 * Ordena un par de números como [lat, lng].
 * Los datos antiguos venían de archivos KML con orden [lng, lat, altura].
 * En Arica la latitud (~ -18) siempre tiene menor valor absoluto que la
 * longitud (~ -70), así que se usa eso para detectar el orden.
 */
const ordenarLatLng = (a, b) => {
    const x = Number(a);
    const y = Number(b);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return Math.abs(x) <= Math.abs(y) ? [x, y] : [y, x];
};

/** Convierte un punto en cualquier formato conocido a [lat, lng], o null. */
const parsePunto = (punto) => {
    if (punto == null) return null;
    if (Array.isArray(punto)) return ordenarLatLng(punto[0], punto[1]);
    if (typeof punto === "object") {
        // { lat, lng }  |  { latitude, longitude }  |  GeoPoint de Firestore
        const lat = punto.lat ?? punto.latitude;
        const lng = punto.lng ?? punto.longitude;
        if (lat === undefined || lng === undefined) return null;
        const la = Number(lat);
        const ln = Number(lng);
        return Number.isFinite(la) && Number.isFinite(ln) ? [la, ln] : null;
    }
    return null;
};

/**
 * Lee una ruta guardada en cualquiera de los formatos que existen en la base
 * de datos (texto JSON, arreglo de arreglos, arreglo de objetos) y la devuelve
 * como [[lat, lng], ...]. Devuelve [] si está vacía o no se puede leer.
 */
export const parseRuta = (valor) => {
    if (valor == null) return [];
    let lista = valor;
    if (typeof valor === "string") {
        if (valor.trim() === "") return [];
        try {
            lista = JSON.parse(valor);
        } catch {
            return [];
        }
    }
    if (!Array.isArray(lista)) return [];
    return lista.map(parsePunto).filter(Boolean);
};

/** Convierte [[lat, lng], ...] al formato que se guarda en Firestore. */
export const rutaParaGuardar = (coordenadas) =>
    parseRuta(coordenadas).map(([lat, lng]) => ({ lat, lng }));

/**
 * Lee las coordenadas de un paradero (GeoPoint u objeto) y las devuelve como
 * { latitude, longitude }, o null si no son válidas.
 */
export const parseCoordenadasParadero = (valor) => {
    const punto = parsePunto(valor);
    return punto ? { latitude: punto[0], longitude: punto[1] } : null;
};

const COLOR_IDA = "#1e90ff";
const COLOR_VUELTA = "#ba1a3a";

/** Convierte un documento de "lineas" al objeto que usa la app. */
export const normalizarLinea = (id, datos = {}) => {
    const nombre = String(datos.nombre || "Sin nombre")
        .replace(/ \((ida|vuelta)\)/gi, "")
        .trim();

    const ida = parseRuta(datos.ruta_ida);
    const vuelta = parseRuta(datos.ruta_vuelta);

    return {
        id,
        nombre,
        tarifaDia: Number(datos.tarifaDia) || 1000,
        tarifaNoche: Number(datos.tarifaNoche) || 1300,
        // coordenadas = null cuando el tramo no tiene recorrido dibujado
        ida: { coordenadas: ida.length > 1 ? ida : null, color: datos.color_ida || datos.color || COLOR_IDA },
        vuelta: { coordenadas: vuelta.length > 1 ? vuelta : null, color: datos.color_vuelta || datos.color || COLOR_VUELTA },
    };
};

/** true si la línea tiene al menos un tramo (ida o vuelta) dibujado. */
export const lineaTieneRecorrido = (linea) =>
    Boolean(linea.ida.coordenadas || linea.vuelta.coordenadas);

/** Convierte un documento de "paraderos" al objeto que usa la app. */
export const normalizarParadero = (id, datos = {}) => ({
    id,
    nombre: datos.nombre || "Paradero",
    direccion: datos.direccion || "",
    imagen: datos.imagen || "",
    coordenadas: parseCoordenadasParadero(datos.coordenadas),
});

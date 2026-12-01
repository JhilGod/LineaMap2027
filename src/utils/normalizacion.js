// src/utils/normalizacion.js
//
// Revisa los documentos de Firestore y calcula qué cambios hacen falta para
// dejarlos en el formato oficial (ver utils/formatos.js). No escribe nada: solo
// devuelve la lista de cambios. La usan el panel de administración
// (Mantenimiento) y el script scripts/normalizar-firestore.mjs.

import { parseRuta, rutaParaGuardar, parseCoordenadasParadero } from "./formatos.js";

const esRutaOficial = (valor) =>
    Array.isArray(valor) &&
    valor.every((p) => p && typeof p === "object" && !Array.isArray(p) && typeof p.lat === "number" && typeof p.lng === "number");

/**
 * @param {Array<{id: string, datos: object}>} lineas     Documentos de "lineas"
 * @param {Array<{id: string, datos: object}>} paraderos  Documentos de "paraderos"
 * @param {object} opciones
 * @param {(valor: any) => boolean} opciones.esGeoPoint
 * @param {(lat: number, lng: number) => any} opciones.crearGeoPoint
 * @returns {{ cambios: Array, avisos: Array<string> }}
 *   cambios: { coleccion, id, tipo: "actualizar"|"borrar", datos?, descripcion }
 */
export const planificarNormalizacion = (lineas, paraderos, { esGeoPoint, crearGeoPoint }) => {
    const cambios = [];
    const avisos = [];

    // ---------- LÍNEAS ----------
    for (const { id, datos } of lineas) {
        const nombre = datos.nombre || id;
        const actualizacion = {};

        for (const campo of ["ruta_ida", "ruta_vuelta"]) {
            if (!esRutaOficial(datos[campo])) {
                actualizacion[campo] = rutaParaGuardar(parseRuta(datos[campo]));
            }
        }
        for (const campo of ["tarifaDia", "tarifaNoche"]) {
            if (datos[campo] !== undefined && typeof datos[campo] !== "number") {
                actualizacion[campo] = Number(datos[campo]);
            }
        }

        const puntosIda = parseRuta(datos.ruta_ida).length;
        const puntosVuelta = parseRuta(datos.ruta_vuelta).length;
        if (puntosIda < 2 && puntosVuelta < 2) {
            avisos.push(`"${nombre}" no tiene recorrido dibujado (no se muestra en el mapa).`);
        } else if (puntosIda < 2 || puntosVuelta < 2) {
            avisos.push(`"${nombre}" tiene solo ${puntosIda < 2 ? "la vuelta" : "la ida"} dibujada.`);
        }

        if (Object.keys(actualizacion).length > 0) {
            cambios.push({
                coleccion: "lineas",
                id,
                tipo: "actualizar",
                datos: actualizacion,
                descripcion: `"${nombre}": convertir ${Object.keys(actualizacion).join(", ")} al formato oficial (ida ${puntosIda} pts, vuelta ${puntosVuelta} pts)`,
            });
        }
    }

    // ---------- PARADEROS ----------
    const vistos = new Map();
    const ordenados = [...paraderos].sort((a, b) => a.id.localeCompare(b.id));

    for (const { id, datos } of ordenados) {
        const nombre = datos.nombre || id;
        const coords = parseCoordenadasParadero(datos.coordenadas);

        if (!coords) {
            avisos.push(`"${nombre}" (${id}) no tiene coordenadas válidas (no se muestra en el mapa).`);
            continue;
        }

        const clave = `${String(nombre).trim().toLowerCase()}|${coords.latitude.toFixed(6)}|${coords.longitude.toFixed(6)}`;
        if (vistos.has(clave)) {
            cambios.push({
                coleccion: "paraderos",
                id,
                tipo: "borrar",
                descripcion: `"${nombre}" (${id}) es una copia de ${vistos.get(clave)}: borrar`,
            });
            continue;
        }
        vistos.set(clave, id);

        if (!esGeoPoint(datos.coordenadas)) {
            cambios.push({
                coleccion: "paraderos",
                id,
                tipo: "actualizar",
                datos: { coordenadas: crearGeoPoint(coords.latitude, coords.longitude) },
                descripcion: `"${nombre}" (${id}): convertir coordenadas a GeoPoint`,
            });
        }

        if (/gstatic\.com|googleusercontent\.com|streetviewpixels|encrypted-tbn/i.test(datos.imagen || "")) {
            avisos.push(`"${nombre}" usa una foto enlazada desde Google: conviene subir una foto propia.`);
        }
    }

    return { cambios, avisos };
};

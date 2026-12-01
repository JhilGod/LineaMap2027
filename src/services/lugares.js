// src/services/lugares.js
//
// Nombres de lugares con Nominatim (OpenStreetMap).
// Política de uso: máximo 1 petición por segundo; solo se consulta cuando el
// usuario elige un punto, nunca de forma automática.

const URL_NOMINATIM = "https://nominatim.openstreetmap.org";

/**
 * Devuelve un nombre legible para un punto ("Avenida Santa María 1500"),
 * o null si no se pudo obtener.
 */
export const nombreDelPunto = async ([lat, lng], idioma = "es") => {
    try {
        const url = `${URL_NOMINATIM}/reverse?format=json&zoom=18&lat=${lat}&lon=${lng}&accept-language=${idioma}`;
        const res = await fetch(url);
        if (!res.ok) return null;
        const datos = await res.json();
        const a = datos.address || {};
        const calle = a.road || a.pedestrian || a.footway;
        if (calle) return [calle, a.house_number].filter(Boolean).join(" ");
        return datos.name || datos.display_name?.split(",")[0] || null;
    } catch {
        return null;
    }
};

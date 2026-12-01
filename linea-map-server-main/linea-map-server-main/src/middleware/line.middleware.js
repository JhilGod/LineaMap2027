import { city } from '../models/City.js';
import { carrier } from '../models/Carrier.js';
import { pool } from '../db/pool.js';
import { AppError } from '../errors/AppError.js';
import { asyncHandler } from './asyncHandler.js';

/**
 * Verifica que la ciudad exista.
 * Busca city_id en req.body (para creación) o en req.body/req.params según necesites.
 * Ajusta según el contexto.
 */
export const validateCityExists = asyncHandler(async (req, res, next) => {
    const cityId = req.body.city_id || req.params.cityId; // para GET /cities/:cityId/lines usamos params
    if (!cityId) return next(); // si no se necesita validar, continua

    const cityData = await city.findOne({ where: { id: cityId } });
    if (!cityData) throw new AppError('Ciudad no encontrada', 404);

    // Guardar la ciudad en req para que el controlador o siguientes middlewares la usen
    req.city = cityData;
    next();
});

/**
 * Verifica que la geometría de la linea (si se proporciona) esté dentro de los bounds de la ciudad.
 * Necesita que req.city ya este cargado (por validateCityExists).
 */
export const validateGeometryWithinCity = asyncHandler(async (req, res, next) => {
    const geometry = req.body.geometry;
    if (!geometry || !req.city) return next(); // si no hay geometria o no se esta validando ciudad, sigue

    const { rows: [withinRow] } = await pool.query(
        `SELECT ST_Within($1::geometry, $2::geometry) AS is_within`,
        [geometry, req.city.bounds]
    );

    if (!withinRow.is_within) {
        throw new AppError('La geometria de la linea se sale de los limites de la ciudad.', 400);
    }
    next();
});

/**
 * Verifica que el carrier_id (si se envía y no es nulo) corresponda a un carrier existente.
 */
export const validateCarrierExists = asyncHandler(async (req, res, next) => {
    const carrierId = req.body.carrier_id;
    if (!carrierId) return next(); // si es nulo o no se envía, sigue

    const carrierExists = await carrier.findOne({ where: { id: carrierId } });
    if (!carrierExists) throw new AppError('El transportista (carrier) no existe', 404);

    next();
});

/**
 * (Solo para creacion) Inserta las relaciones line_streets y verifica que al menos una calle intersecte.
 * Debe ejecutarse DESPUES de que la linea se haya creado, pero para hacerlo en middleware,
 * podemos engancharnos después de la creacion usando un truco o mantener solo la validacion.
 * 
 * Alternativa: este middleware podria lanzarse antes de crear la linea (pre-creacion) para validar
 * que al menos haya una calle, y luego en el controlador hacer la inserción real.
 */
export const validateLineIntersectsStreets = asyncHandler(async (req, res, next) => {
    const { city_id, geometry } = req.body;
    if (!city_id || !geometry) return next(); // solo cuando se crea

    const { rowCount } = await pool.query(
        `SELECT s.id FROM streets s WHERE s.city_id = $1 AND ST_Intersects(s.geometry, $2::geometry) LIMIT 1`,
        [city_id, geometry]
    );

    if (rowCount === 0) {
        throw new AppError('La línea no coincide con ninguna calle de la ciudad.', 400);
    }

    next();
});
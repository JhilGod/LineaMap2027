import { pool } from '../db/pool.js';
import { lines } from '../models/Lines.js';
import { city } from '../models/City.js';
import { AppError } from '../errors/AppError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

// GET /lines/:id/streets
export const getLineStreets = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const line = await lines.findOne({ where: { id } });
    if (!line) throw new AppError('Línea no encontrada', 404);

    const { rows } = await pool.query(
        `SELECT s.* FROM streets s
         JOIN line_streets ls ON ls.street_id = s.id
         WHERE ls.line_id = $1`,
        [id]
    );
    res.status(200).json(rows);
});

// GET /cities/:cityId/lines
export const getLinesByCity = asyncHandler(async (req, res) => {
    const { cityId } = req.params;
    let { limit, offset } = req.query;

    limit = parseInt(limit, 10) || DEFAULT_LIMIT;
    offset = parseInt(offset, 10) || 0;

    if (limit > MAX_LIMIT) {
        throw new AppError(`El límite máximo es ${MAX_LIMIT}`, 400);
    }

    const linesList = await lines.findAll({
        where: { city_id: cityId },
        options: { limit, offset }
    });

    return res.status(200).json(linesList);
});

// GET /lines/:id
export const getLineById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const line = await lines.findOne({ where: { id } });
    if (!line) throw new AppError('Línea no encontrada', 404);
    return res.status(200).json(line);
});

export const createLine = asyncHandler(async (req, res) => {
    const { city_id, geometry, carrier_id, ...rest } = req.body;

    const cityData = await city.findOne({ where: { id: city_id } });
    if (!cityData) {
        throw new AppError('Ciudad no encontrada', 404);
    }

    const { rows: [withinRow] } = await pool.query(
        `SELECT ST_Within($1::geometry, $2::geometry) AS is_within`,
        [geometry, cityData.bounds]
    );

    if (!withinRow.is_within) {
        throw new AppError(
            'La geometria de la linea se sale de los limites de la ciudad.',
            400
        );
    }

    const newLine = await lines.create({
        city_id,
        geometry,
        carrier_id: carrier_id || null,
        ...rest
    });

    const { rowCount } = await pool.query(
        `INSERT INTO line_streets (line_id, street_id)
         SELECT $1, s.id
         FROM streets s
         WHERE s.city_id = $2
           AND ST_Intersects(s.geometry, $3::geometry)
         RETURNING street_id`,
        [newLine.id, city_id, geometry]
    );

    if (rowCount === 0) {
        await lines.delete({ where: { id: newLine.id } });
        throw new AppError(
            'La línea no coincide con ninguna calle de la ciudad. Verifique la geometria.',
            400
        );
    }

    return res.status(201).json(newLine);
});

// PUT /lines/:id
export const updateLine = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { geometry, city_id } = req.body;

    const existingLine = await lines.findOne({ where: { id } });
    if (!existingLine) throw new AppError('Linea no encontrada', 404);

    if (geometry || city_id) {
        const targetCityId = city_id || existingLine.city_id;
        const targetGeometry = geometry || existingLine.geometry;

        const cityData = await city.findOne({ where: { id: targetCityId } });
        if (!cityData) throw new AppError('Ciudad no encontrada', 404);

        const { rows: [withinRow] } = await pool.query(
            `SELECT ST_Within($1::geometry, $2::geometry) AS is_within`,
            [targetGeometry, cityData.bounds]
        );
        if (!withinRow.is_within) {
            throw new AppError(
                'La nueva geometria se sale de los limites de la ciudad.',
                400
            );
        }

        if (geometry) {
            await pool.query(
                `DELETE FROM line_streets WHERE line_id = $1`,
                [id]
            );

            const { rowCount } = await pool.query(
                `INSERT INTO line_streets (line_id, street_id)
                 SELECT $1, s.id
                 FROM streets s
                 WHERE s.city_id = $2
                   AND ST_Intersects(s.geometry, $3::geometry)
                 RETURNING street_id`,
                [id, targetCityId, targetGeometry]
            );

            if (rowCount === 0) {
                throw new AppError(
                    'La nueva geometría no coincide con ninguna calle de la ciudad. No se actualizó la línea.',
                    400
                );
            }
        }
    }

    const updatedLine = await lines.update({
        where: { id },
        data: req.body
    });

    if (!updatedLine) throw new AppError('No se pudo actualizar la línea', 500);

    return res.status(200).json(updatedLine);
});

// DELETE /lines/:id
export const deleteLine = asyncHandler(async (req, res) => {
    const result = await lines.delete({ where: { id: req.params.id } });
    if (result.changes === 0) throw new AppError('Línea no encontrada', 404);
    return res.status(200).json({ message: 'Línea eliminada' });
});
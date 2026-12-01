import { city } from '../models/City.js';
import { AppError } from '../errors/AppError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export const getCities = asyncHandler(async (req, res) => {
    let { limit, offset } = req.query;
    limit = parseInt(limit, 10) || DEFAULT_LIMIT;
    offset = parseInt(offset, 10) || 0;

    if (limit > MAX_LIMIT) {
        throw new AppError(`El limite maximo es ${MAX_LIMIT}`, 400);
    }

    const cities = await city.findAll({ options: { limit, offset } });
    return res.status(200).json(cities);
});

export const getCity = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const cityData = await city.findOne({
        where: { id }
    });

    if (!cityData) {
        throw new AppError('Ciudad no encontrada', 404);
    }

    return res.status(200).json(cityData);
});

export const createCity = asyncHandler(async (req, res) => {
    const newCity = await city.create(req.body);
    return res.status(201).json(newCity);
});
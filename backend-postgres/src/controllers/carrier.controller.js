import { carrier } from '../models/Carrier.js';
import { company } from '../models/Company.js';
import { AppError } from '../errors/AppError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

// GET /carriers
export const getCarriers = asyncHandler(async (req, res) => {
    const carriers = await carrier.findAll();
    res.status(200).json(carriers);
});

// GET /carriers/:id
export const getCarrier = asyncHandler(async (req, res) => {
    const c = await carrier.findOne({ where: { id: req.params.id } });
    if (!c) throw new AppError('Transportista no encontrado', 404);
    res.status(200).json(c);
});

// POST /carriers
export const createCarrier = asyncHandler(async (req, res) => {
    const { company_id, ...rest } = req.body;
    const comp = await company.findOne({ where: { id: company_id } });
    if (!comp) throw new AppError('La compañia no existe', 404);
    const newCarrier = await carrier.create({ company_id, ...rest });
    res.status(201).json(newCarrier);
});

// PUT /carriers/:id
export const updateCarrier = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const existing = await carrier.findOne({ where: { id } });
    if (!existing) throw new AppError('Transportista no encontrado', 404);

    if (req.body.company_id) {
        const comp = await company.findOne({ where: { id: req.body.company_id } });
        if (!comp) throw new AppError('La compañia no existe', 404);
    }

    const updated = await carrier.update({ where: { id }, data: req.body });
    if (!updated) throw new AppError('No se pudo actualizar', 500);
    res.status(200).json(updated);
});

// DELETE /carriers/:id
export const deleteCarrier = asyncHandler(async (req, res) => {
    const result = await carrier.delete({ where: { id: req.params.id } });
    if (result.changes === 0) throw new AppError('Transportista no encontrado', 404);
    res.status(200).json({ message: 'Transportista eliminado' });
});
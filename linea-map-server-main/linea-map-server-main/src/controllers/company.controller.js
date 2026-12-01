import { company } from '../models/Company.js';
import { AppError } from '../errors/AppError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

// GET /companies
export const getCompanies = asyncHandler(async (req, res) => {
    const companies = await company.findAll();
    res.status(200).json(companies);
});

// GET /companies/:id
export const getCompany = asyncHandler(async (req, res) => {
    const c = await company.findOne({ where: { id: req.params.id } });
    if (!c) throw new AppError('Compañia no encontrada', 404);
    res.status(200).json(c);
});

// POST /companies
export const createCompany = asyncHandler(async (req, res) => {
    const newCompany = await company.create(req.body);
    res.status(201).json(newCompany);
});

// PUT /companies/:id
export const updateCompany = asyncHandler(async (req, res) => {
    const existing = await company.findOne({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Compañia no encontrada', 404);

    const updated = await company.update({ where: { id: req.params.id }, data: req.body });
    if (!updated) throw new AppError('No se pudo actualizar', 500);
    res.status(200).json(updated);
});

// DELETE /companies/:id
export const deleteCompany = asyncHandler(async (req, res) => {
    const result = await company.delete({ where: { id: req.params.id } });
    if (result.changes === 0) throw new AppError('Compañia no encontrada', 404);
    res.status(200).json({ message: 'Compañia eliminada' });
});
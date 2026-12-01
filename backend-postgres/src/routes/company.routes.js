import { Router } from 'express';
import {
    getCompanies,
    getCompany,
    createCompany,
    updateCompany,
    deleteCompany
} from '../controllers/company.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';

const router = new Router();

router.get('/companies', authenticate, getCompanies);
router.get('/companies/:id', authenticate, getCompany);
router.post('/companies', authenticate, requireAdmin, createCompany);
router.put('/companies/:id', authenticate, requireAdmin, updateCompany);
router.delete('/companies/:id', authenticate, requireAdmin, deleteCompany);

export default router;
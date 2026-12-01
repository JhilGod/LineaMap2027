import { Router } from 'express';
import {
    getCarriers,
    getCarrier,
    createCarrier,
    updateCarrier,
    deleteCarrier
} from '../controllers/carrier.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';

const router = new Router();

router.get('/carriers', authenticate, getCarriers);
router.get('/carriers/:id', authenticate, getCarrier);
router.post('/carriers', authenticate, requireAdmin, createCarrier);
router.put('/carriers/:id', authenticate, requireAdmin, updateCarrier);
router.delete('/carriers/:id', authenticate, requireAdmin, deleteCarrier);

export default router;
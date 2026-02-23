import { Router } from 'express';
import * as planController from './plan.controller';
import { authenticate, authorize } from '../../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET plans is public (needed for subscription page before login)
router.get('/', authorize('admin', 'superadmin'), planController.getPlans);

// POST requires superadmin
router.post('/', authorize('superadmin'), planController.createPlan);

export default router;

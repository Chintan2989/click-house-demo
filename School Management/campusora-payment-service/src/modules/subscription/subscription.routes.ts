import { Router } from 'express';
import * as subscriptionController from './subscription.controller';
import { authenticate, authorize } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/checkout', authorize('admin'), subscriptionController.createOrder);
router.post('/verify', authorize('admin'), subscriptionController.verifyPayment);

export default router;

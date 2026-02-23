import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import * as branchController from './branch.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Read — all authenticated roles (service layer scopes by campus)
router.get('/', branchController.getBranches);
router.get('/:id', branchController.getBranch);

// Write — superadmin and admin only
router.post('/', authorize('superadmin', 'admin'), branchController.createBranch);
router.patch('/:id', authorize('superadmin', 'admin'), branchController.updateBranch);
router.delete('/:id', authorize('superadmin', 'admin'), branchController.deleteBranch);

export default router;

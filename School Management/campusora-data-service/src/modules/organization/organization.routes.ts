import express from 'express';
import * as organizationController from './organization.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { upload } from '../../middleware/upload.middleware';

const router = express.Router();

// Create organization (supports both JWT token and x-internal-secret)
router.post('/', authenticate, organizationController.createOrganization);

// Get current user's organization (supports both JWT token and x-internal-secret with x-user-id header)
router.get('/my', authenticate, organizationController.getMyOrganization);

router.get('/:id', authenticate, organizationController.getOrganization);
router.get('/', authenticate, organizationController.listOrganizations);
router.put('/:id', authenticate, organizationController.updateOrganization);
router.patch('/:id/logo', authenticate, upload.single('logo'), organizationController.uploadOrganizationLogo);
router.delete('/:id', authenticate, organizationController.deleteOrganization);

export default router;

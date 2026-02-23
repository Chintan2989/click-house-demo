import { Router } from 'express';
import * as campusController from './campus.controller';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { upload } from '../../middleware/upload.middleware';

const router = Router();

// All campus routes require authentication (supports both JWT and x-internal-secret)
router.use(authenticate);

// GET /api/campuses/user-campus/:userId — Get campus by userId
router.get('/user-campus/:userId', campusController.getCampusByUserId);

// GET /api/campuses/organization/:organizationId — Get all campuses for an organization
router.get('/organization/:organizationId', campusController.getCampusesByOrganization);

// GET /api/campuses — List all campuses (filtered by organization if provided)
router.get('/', campusController.getCampuses);

// GET /api/campuses/:id — Get campus by ID
router.get('/:id', campusController.getCampus);

// POST /api/campuses — SuperAdmin or Admin (creating their own campus)
router.post('/', authorize('superadmin', 'admin'), campusController.createCampus);

// PATCH /api/campuses/:id — SuperAdmin or Admin
router.patch('/:id', authorize('superadmin', 'admin'), campusController.updateCampus);

// PATCH /api/campuses/:id/logo — Upload campus logo
router.patch('/:id/logo', authorize('superadmin', 'admin'), upload.single('logo'), campusController.uploadCampusLogo);

// PATCH /api/campuses/:campusId/subscription — Update campus subscription
router.patch('/:campusId/subscription', campusController.updateCampusSubscription);

// DELETE /api/campuses/:id — SuperAdmin or Admin
router.delete('/:id', authorize('superadmin', 'admin'), campusController.deleteCampus);

export default router;

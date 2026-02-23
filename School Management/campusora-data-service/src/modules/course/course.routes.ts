import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import * as courseController from './course.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Read — all authenticated roles (service layer scopes by school)
router.get('/', courseController.getCourses);
router.get('/:id', courseController.getCourse);

// Write — superadmin and admin only
router.post('/', authorize('superadmin', 'admin'), courseController.createCourse);
router.patch('/:id', authorize('superadmin', 'admin'), courseController.updateCourse);
router.delete('/:id', authorize('superadmin', 'admin'), courseController.deleteCourse);

export default router;

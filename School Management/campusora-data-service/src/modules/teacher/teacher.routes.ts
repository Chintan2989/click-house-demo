import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import * as teacherController from './teacher.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Read — all authenticated roles (service layer scopes by school)
router.get('/', teacherController.getTeachers);
router.get('/:id', teacherController.getTeacher);
router.get('/user/:userId', teacherController.getTeacherByUserId); // New route to get teacher by auth user ID

// Write — superadmin and admin only
router.post('/', authorize('admin'), teacherController.createTeacher);
router.patch('/:id', authorize('superadmin', 'admin'), teacherController.updateTeacher);
router.delete('/:id', authorize('superadmin', 'admin'), teacherController.deleteTeacher);

export default router;

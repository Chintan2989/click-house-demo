import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import * as studentController from './student.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Read — all authenticated roles (service layer scopes by role/school/children)
router.get('/',  studentController.getStudents);
router.get('/:id', studentController.getStudent);

// Write — superadmin and admin only
router.post('/', authorize('superadmin', 'admin'), studentController.createStudent);
router.patch('/:id', authorize('superadmin', 'admin'), studentController.updateStudent);
router.delete('/:id', authorize('superadmin', 'admin'), studentController.deleteStudent);

// Document upload and verification
router.post('/:id/upload-document', authorize('superadmin', 'admin'), studentController.uploadDocument);
router.post('/:id/confirm', authorize('superadmin', 'admin'), studentController.confirmStudent);
router.post('/:id/verify-otp', authorize('superadmin', 'admin'), studentController.verifyOTP);

export default router;

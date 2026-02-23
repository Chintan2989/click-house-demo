import express from 'express';
import * as classController from './class.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// GET /api/classes - Get all classes (with pagination, search, filters)
router.get('/', classController.getClasses);

// GET /api/classes/stats - Get class statistics
router.get('/stats', classController.getStats);

// GET /api/classes/:id - Get a single class by ID
router.get('/:id', classController.getClass);

// POST /api/classes - Create a new class (admin/superadmin only)
router.post('/', classController.createClass);

// PATCH /api/classes/:id - Update an existing class (admin/superadmin only)
router.patch('/:id', classController.updateClass);

// DELETE /api/classes/:id - Soft delete a class (admin/superadmin only)
router.delete('/:id', classController.deleteClass);

// POST /api/classes/:id/students - Add a student to a class (admin/superadmin only)
router.post('/:id/students', classController.addStudent);

// DELETE /api/classes/:id/students/:studentId - Remove a student from a class (admin/superadmin only)
router.delete('/:id/students/:studentId', classController.removeStudent);

export default router;

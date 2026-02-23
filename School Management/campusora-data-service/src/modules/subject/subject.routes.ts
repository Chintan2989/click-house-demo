import express from 'express';
import { subjectController } from './subject.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all subjects with optional filters
router.get('/', subjectController.getAllSubjects.bind(subjectController));

// Get subjects by campus
router.get('/campus/:campusId', subjectController.getSubjectsByCampus.bind(subjectController));

// Get subjects by teacher
router.get('/teacher/:teacherId', subjectController.getSubjectsByTeacher.bind(subjectController));

// Get subjects by class
router.get('/class/:classId', subjectController.getSubjectsByClass.bind(subjectController));

// Get subject by ID
router.get('/:id', subjectController.getSubjectById.bind(subjectController));

// Create new subject
router.post('/', subjectController.createSubject.bind(subjectController));

// Update subject
router.put('/:id', subjectController.updateSubject.bind(subjectController));

// Delete subject (soft delete)
router.delete('/:id', subjectController.deleteSubject.bind(subjectController));

export default router;

import { Request, Response } from 'express';
import { subjectService } from './subject.service';
import { AuthRequest } from '../../middleware/auth.middleware';

export class SubjectController {
  // Get all subjects
  async getAllSubjects(req: Request, res: Response) {
    try {
      const { campus, teacher } = req.query;

      if (!campus) {
        return res.status(400).json({
          success: false,
          message: 'Campus ID is required',
        });
      }

      const subjects = await subjectService.getAllSubjects(
        campus as string,
        teacher as string,
      );

      return res.status(200).json({
        success: true,
        data: subjects,
        count: subjects.length,
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        message: error.message || 'Error fetching subjects',
      });
    }
  }

  // Get subject by ID
  async getSubjectById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const subject = await subjectService.getSubjectById(id);

      return res.status(200).json({
        success: true,
        data: subject,
      });
    } catch (error: any) {
      const statusCode = error.message === 'Subject not found' ? 404 : 400;
      return res.status(statusCode).json({
        success: false,
        message: error.message || 'Error fetching subject',
      });
    }
  }

  // Create new subject
  async createSubject(req: AuthRequest, res: Response) {
    try {
      const subjectData = {
        ...req.body,
        createdBy: req?.user?.id || req.body.createdBy,
      };

      console.log('Creating subject with data:', subjectData);

      const subject = await subjectService.createSubject(subjectData);

      return res.status(201).json({
        success: true,
        message: 'Subject created successfully',
        data: subject,
      });
    } catch (error: any) {
      const statusCode = error.code === 11000 ? 409 : 400;
      return res.status(statusCode).json({
        success: false,
        message: error.code === 11000 
          ? 'Subject code already exists in this campus' 
          : error.message || 'Error creating subject',
      });
    }
  }

  // Update subject
  async updateSubject(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const subject = await subjectService.updateSubject(id, req.body);

      return res.status(200).json({
        success: true,
        message: 'Subject updated successfully',
        data: subject,
      });
    } catch (error: any) {
      const statusCode = error.message === 'Subject not found' ? 404 : 400;
      return res.status(statusCode).json({
        success: false,
        message: error.message || 'Error updating subject',
      });
    }
  }

  // Delete subject (soft delete)
  async deleteSubject(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const subject = await subjectService.deleteSubject(id);

      return res.status(200).json({
        success: true,
        message: 'Subject deleted successfully',
        data: subject,
      });
    } catch (error: any) {
      const statusCode = error.message === 'Subject not found' ? 404 : 400;
      return res.status(statusCode).json({
        success: false,
        message: error.message || 'Error deleting subject',
      });
    }
  }

  // Get subjects by campus
  async getSubjectsByCampus(req: Request, res: Response) {
    try {
      const { campusId } = req.params;
      const subjects = await subjectService.getSubjectsByCampus(campusId);

      return res.status(200).json({
        success: true,
        data: subjects,
        count: subjects.length,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Error fetching subjects',
      });
    }
  }

  // Get subjects by teacher
  async getSubjectsByTeacher(req: Request, res: Response) {
    try {
      const { teacherId } = req.params;
      const subjects = await subjectService.getSubjectsByTeacher(teacherId);

      return res.status(200).json({
        success: true,
        data: subjects,
        count: subjects.length,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Error fetching subjects',
      });
    }
  }

  // Get subjects by class
  async getSubjectsByClass(req: Request, res: Response) {
    try {
      const { classId } = req.params;
      const subjects = await subjectService.getSubjectsByClass(classId);

      return res.status(200).json({
        success: true,
        data: subjects,
        count: subjects.length,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Error fetching subjects',
      });
    }
  }
}

export const subjectController = new SubjectController();

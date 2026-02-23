import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middleware/auth.middleware';
import * as studentService from './student.service';

export const getStudents = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await studentService.getAllStudents(
      req.user!.role,
      req.user!.id,
      {
        page: Number(req.query['page']) || 1,
        limit: Number(req.query['limit']) || 10,
        grade: req.query['grade'] as string | undefined,
        search: req.query['search'] as string | undefined,
        campusId: req.query['campusId'] as string | undefined,
      }
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getStudent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const student = await studentService.getStudentById(
      req.params['id']!,
      req.user!.role,
      req.user!.id
    );
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

export const createStudent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const student = await studentService.createStudent(
      req.body as Parameters<typeof studentService.createStudent>[0]
    );
    res.status(201).json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

export const updateStudent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const student = await studentService.updateStudent(
      req.params['id']!,
      req.body as Parameters<typeof studentService.updateStudent>[1],
      req.user!.role
    );
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

export const deleteStudent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await studentService.deleteStudent(
      req.params['id']!,
      req.user!.role
    );
    res.json({ success: true, message: 'Student deactivated' });
  } catch (err) {
    next(err);
  }
};

export const uploadDocument = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, type, url } = req.body;
    const student = await studentService.uploadStudentDocument(
      req.params['id']!,
      { name, type, url }
    );
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

export const confirmStudent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await studentService.confirmStudent(req.params['id']!);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const verifyOTP = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { parentOtp, studentOtp } = req.body;
    const result = await studentService.verifyStudentOTP(
      req.params['id']!, 
      parentOtp, 
      studentOtp
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middleware/auth.middleware';
import * as teacherService from './teacher.service';

export const getTeachers = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    console.log('User info:', req.user);
    const result = await teacherService.getAllTeachers(
      {
        page: Number(req.query['page']) || 1,
        limit: Number(req.query['limit']) || 10,
        subject: req.query['subject'] as string | undefined,
        search: req.query['search'] as string | undefined,
        campusId: req.query['campusId'] as string | undefined,
      }
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getTeacher = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teacher = await teacherService.getTeacherById(
      req.params['id']!
    );
    res.json({ success: true, data: teacher });
  } catch (err) {
    next(err);
  }
};

export const getTeacherByUserId = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teacher = await teacherService.getTeacherByUserId(
      req.params['userId']!
    );
    res.json({ success: true, data: teacher });
  } catch (err) {
    next(err);
  }
}

export const createTeacher = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teacher = await teacherService.createTeacher(
      req.body as Parameters<typeof teacherService.createTeacher>[0]
    );
    res.status(201).json({ success: true, data: teacher });
  } catch (err) {
    next(err);
  }
};

export const updateTeacher = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teacher = await teacherService.updateTeacher(
      req.params['id']!,
      req.body as Parameters<typeof teacherService.updateTeacher>[1],
      req.user!.role
    );
    res.json({ success: true, data: teacher });
  } catch (err) {
    next(err);
  }
};

export const deleteTeacher = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await teacherService.deleteTeacher(
      req.params['id']!,
      req.user!.role
    );
    res.json({ success: true, message: 'Teacher deactivated' });
  } catch (err) {
    next(err);
  }
};

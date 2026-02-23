import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middleware/auth.middleware';
import * as courseService from './course.service';

export const getCourses = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await courseService.getAllCourses(
      {
        page: Number(req.query['page']) || 1,
        limit: Number(req.query['limit']) || 10,
        search: req.query['search'] as string | undefined,
        campusId: req.query['campusId'] as string | undefined,
      }
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getCourse = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const course = await courseService.getCourseById(
      req.params['id']!,
      req.user!.role
    );
    res.json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
};

export const createCourse = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const course = await courseService.createCourse(
      req.body as Parameters<typeof courseService.createCourse>[0]
    );
    res.status(201).json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
};

export const updateCourse = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const course = await courseService.updateCourse(
      req.params['id']!,
      req.body as Parameters<typeof courseService.updateCourse>[1],
      req.user!.role
    );
    res.json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
};

export const deleteCourse = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await courseService.deleteCourse(
      req.params['id']!,
      req.user!.role
    );
    res.json({ success: true, message: 'Department deactivated successfully' });
  } catch (err) {
    next(err);
  }
};

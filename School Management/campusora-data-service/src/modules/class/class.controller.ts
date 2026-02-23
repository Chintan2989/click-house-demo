import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middleware/auth.middleware';
import * as classService from './class.service';

export const getClasses = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await classService.getAllClasses(
      {
        page: Number(req.query['page']) || 1,
        limit: Number(req.query['limit']) || 10,
        search: req.query['search'] as string | undefined,
        campusId: req.query['campusId'] as string | undefined,
        name: req.query['name'] as string | undefined,
        branch: req.query['branch'] as string | undefined,
        department: req.query['department'] as string | undefined,
      }
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getClass = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const classDoc = await classService.getClassById(
      req.params['id']!,
      req.user!.role
    );
    res.json({ success: true, data: classDoc });
  } catch (err) {
    next(err);
  }
};

export const createClass = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const classDoc = await classService.createClass(
      req.body as Parameters<typeof classService.createClass>[0]
    );
    res.status(201).json({ success: true, data: classDoc });
  } catch (err) {
    next(err);
  }
};

export const updateClass = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const classDoc = await classService.updateClass(
      req.params['id']!,
      req.body as Parameters<typeof classService.updateClass>[1],
      req.user!.role
    );
    res.json({ success: true, data: classDoc });
  } catch (err) {
    next(err);
  }
};

export const deleteClass = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await classService.deleteClass(
      req.params['id']!,
      req.user!.role
    );
    res.json({ success: true, message: 'Class deactivated successfully' });
  } catch (err) {
    next(err);
  }
};

export const addStudent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const classDoc = await classService.addStudentToClass(
      req.params['id']!,
      req.body.studentId,
      req.user!.role
    );
    res.json({ success: true, data: classDoc });
  } catch (err) {
    next(err);
  }
};

export const removeStudent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const classDoc = await classService.removeStudentFromClass(
      req.params['id']!,
      req.params['studentId']!,
      req.user!.role
    );
    res.json({ success: true, data: classDoc });
  } catch (err) {
    next(err);
  }
};

export const getStats = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await classService.getClassStats(
      req.query['campusId'] as string | undefined
    );
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
};

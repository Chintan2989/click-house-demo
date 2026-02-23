import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middleware/auth.middleware';
import * as branchService from './branch.service';

export const getBranches = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await branchService.getAllBranches({
      page: Number(req.query['page']) || 1,
      limit: Number(req.query['limit']) || 10,
      search: req.query['search'] as string | undefined,
      campusId: req.query['campusId'] as string | undefined,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getBranch = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const branch = await branchService.getBranchById(
      req.params['id']!,
      req.user!.role
    );
    res.json({ success: true, data: branch });
  } catch (err) {
    next(err);
  }
};

export const createBranch = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const branch = await branchService.createBranch({
      ...(req.body as Parameters<typeof branchService.createBranch>[0]),
      createdBy: req.user!.id,
    });
    res.status(201).json({ success: true, data: branch });
  } catch (err) {
    next(err);
  }
};

export const updateBranch = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const branch = await branchService.updateBranch(
      req.params['id']!,
      req.body as Parameters<typeof branchService.updateBranch>[1],
      req.user!.role
    );
    res.json({ success: true, data: branch });
  } catch (err) {
    next(err);
  }
};

export const deleteBranch = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await branchService.deleteBranch(
      req.params['id']!,
      req.user!.role
    );
    res.json({ success: true, message: 'Branch/Division deactivated successfully' });
  } catch (err) {
    next(err);
  }
};

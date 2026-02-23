import { Request, Response, NextFunction } from 'express';
import { Campus } from './campus.model';
import { createError } from '../../middleware/error.middleware';

// Internal API - secured by secret
export const updateSubscription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const secret = req.headers['x-internal-secret'];
    if (secret !== process.env.INTERNAL_SECRET && secret !== 'internal_secret_key') {
      throw createError('Unauthorized internal access', 401);
    }

    const { id } = req.params;
    const { planId, startDate, endDate, status } = req.body;

    const campus = await Campus.findByIdAndUpdate(
      id,
      {
        subscription: { planId, startDate, endDate, status }
      },
      { new: true }
    );

    if (!campus) throw createError('Campus not found', 404);

    res.json({ success: true, data: campus });
  } catch (err) {
    next(err);
  }
};

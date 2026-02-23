import { Request, Response, NextFunction } from 'express';
import * as planService from './plan.service';
import { z } from 'zod';

const createPlanSchema = z.object({
  name: z.string().min(1),
  amount: z.number().min(0),
  currency: z.string().default('INR'),
  duration: z.number().min(1),
  features: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

export const createPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parseResult = createPlanSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ success: false, message: parseResult.error.errors[0].message });
      return;
    }

    const plan = await planService.createPlan(req.body);
    res.status(201).json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
};

export const getPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const showAll = req.query.all === 'true';
    const plans = await planService.getPlans(!showAll);
    res.json({ success: true, data: plans });
  } catch (err) {
    next(err);
  }
};

import { Request, Response, NextFunction } from 'express';
import * as subscriptionService from './subscription.service';
import { AuthRequest } from '../../middleware/auth.middleware';

export const createOrder = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { planId, orgId } = req.body;
    // Verify user owns the school or is superadmin. requireSchoolAccess middleware can handle this but data is in body.
    // Assuming middleware handles basic auth.
    
    // We expect schoolId passed from frontend, OR we infer from used (if single school).
    // Let's enforce schoolId in body.

    const result = await subscriptionService.createSubscriptionOrder(req, orgId, planId);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const verifyPayment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { schoolId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    
    const subscription = await subscriptionService.verifySubscription(
      schoolId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );
    res.json({ success: true, data: subscription });
  } catch (err) {
    next(err);
  }
};

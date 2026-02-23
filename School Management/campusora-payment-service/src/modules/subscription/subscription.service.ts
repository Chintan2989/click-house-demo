import mongoose from 'mongoose';
import Subscription from './subscription.model';
import Transaction from '../transaction/transaction.model';
import Plan from '../plan/plan.model';
import * as razorpayService from '../../services/razorpay.service';
import * as dataService from '../../services/dataService';
import { createError } from '../../middleware/error.middleware';
import { AuthRequest } from '../../middleware/auth.middleware';

export const createSubscriptionOrder = async (req: AuthRequest, orgId: string, planId: string) => {
  const plan = await Plan.findById(planId);
  if (!plan) throw createError('Plan not found', 404);

  if (plan.amount === 0) {
    // Free plan: Activate immediately
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + plan.duration);

    console.log('Creating free subscription for orgId:', orgId, 'planId:', planId);

    const subscription = await Subscription.create({
      orgId: new mongoose.Types.ObjectId(orgId),
      planId: plan._id,
      startDate,
      endDate,
      status: 'active',
    });

    // Sync with Data Service
    const syncSuccess = await dataService.updateOrganizationSubscription(orgId, {
      subscription: {
        planId: plan._id.toString(),
        startDate,
        endDate,
        status: 'active'
      }
    });

    if (!syncSuccess) {
      console.error('Failed to sync subscription with Data Service');
    }

    return { subscription, isFree: true };
  }

  // Premium plan: Create Razorpay Order
  const order = await razorpayService.createOrder(plan.amount, plan.currency, `rect_${Date.now()}`);
  
  // Create Transaction Record
  const transaction = await Transaction.create({
    schoolId: new mongoose.Types.ObjectId(orgId),
    planId: plan._id,
    razorpayOrderId: order.id,
    amount: plan.amount,
    currency: plan.currency,
    status: 'pending',
  });

  return { order, transaction, isFree: false, keyId: process.env.RAZORPAY_KEY_ID };
};

export const verifySubscription = async (
  orgId: string,
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
) => {
  const isValid = razorpayService.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
  if (!isValid) throw createError('Invalid Payment Signature', 400);

  const transaction = await Transaction.findOne({ razorpayOrderId });
  if (!transaction) throw createError('Transaction not found', 404);

  transaction.razorpayPaymentId = razorpayPaymentId;
  transaction.razorpaySignature = razorpaySignature;
  transaction.status = 'success';
  await transaction.save();

  const plan = await Plan.findById(transaction.planId);
  if (!plan) throw createError('Plan not found', 404);

  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(startDate.getDate() + plan.duration);

  // Deactivate old active subscriptions for this organization
  await Subscription.updateMany(
    { orgId: new mongoose.Types.ObjectId(orgId), status: 'active' },
    { status: 'expired' }
  );

  const subscription = await Subscription.create({
    orgId: new mongoose.Types.ObjectId(orgId),
    planId: plan._id,
    transactionId: transaction._id,
    startDate,
    endDate,
    status: 'active',
  });

  // Sync with Data Service
  const syncSuccess = await dataService.updateOrganizationSubscription(orgId, {
    subscription: {
      planId: plan._id.toString(),
      startDate,
      endDate,
      status: 'active'
    }
  });

  if (!syncSuccess) {
    console.error('Failed to sync subscription with Data Service');
    // We don't rollback payment here, but maybe we should flag it?
    // For now, just logging. Admin can manually fix if needed.
  }

  return subscription;
};

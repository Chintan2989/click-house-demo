import mongoose, { Document, Schema } from 'mongoose';

export interface ISubscription extends Document {
  orgId: mongoose.Types.ObjectId;
  planId: mongoose.Types.ObjectId;
  transactionId?: mongoose.Types.ObjectId;
  startDate: Date;
  endDate: Date;
  status: 'active' | 'expired' | 'cancelled';
}

const SubscriptionSchema: Schema = new Schema(
  {
    orgId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true }, // One active sub per school usually
    planId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Plan' },
    transactionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
  },
  { timestamps: true }
);

export default mongoose.model<ISubscription>('Subscription', SubscriptionSchema);

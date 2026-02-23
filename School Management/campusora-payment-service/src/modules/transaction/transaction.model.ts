import mongoose, { Document, Schema } from 'mongoose';

export interface ITransaction extends Document {
  schoolId: mongoose.Types.ObjectId;
  planId: mongoose.Types.ObjectId;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'success' | 'failed';
}

const TransactionSchema: Schema = new Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, required: true },
    planId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Plan' },
    razorpayOrderId: { type: String, required: true },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
  },
  { timestamps: true }
);

export default mongoose.model<ITransaction>('Transaction', TransactionSchema);

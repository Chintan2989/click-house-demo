import mongoose, { Document, Schema } from 'mongoose';

export interface IPlan extends Document {
  name: string;
  amount: number;
  currency: string;
  duration: number; // in days
  features: string[];
  isActive: boolean;
}

const PlanSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    amount: { type: Number, required: true }, // 0 for free
    currency: { type: String, default: 'INR' },
    duration: { type: Number, required: true }, // 30, 365, etc.
    features: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model<IPlan>('Plan', PlanSchema);

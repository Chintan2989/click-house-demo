import mongoose, { Document, Schema } from 'mongoose';

export interface ICampus extends Document {
  name: string;
  code: string;
  organizationId: mongoose.Types.ObjectId; // Reference to organization
  campusType: 'school' | 'college' | 'tuition';
  address?: string;
  city?: string;
  phone?: string;
  email?: string;
  logo?: string; // Logo URL or path
  isActive: boolean;
  createdBy?: string; // User ID from auth service
  subscription?: {
    planId: string;
    startDate: Date;
    endDate: Date;
    status: 'active' | 'expired' | 'cancelled';
  };
  createdAt: Date;
  updatedAt: Date;
}

const campusSchema = new Schema<ICampus>(
  {
    name: {
      type: String,
      required: [true, 'Campus name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    code: {
      type: String,
      required: [true, 'Campus code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [20, 'Code cannot exceed 20 characters'],
      index: true,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: [true, 'Organization is required'],
      index: true,
    },
    campusType: {
      type: String,
      required: [true, 'Campus type is required'],
      enum: {
        values: ['school', 'college', 'tuition'],
        message: 'Campus type must be either school, college, or tuition',
      },
      index: true,
    },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
    logo: { type: String, trim: true }, // Logo URL or path
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: String }, // User ID from auth service
    subscription: {
      planId: { type: String },
      startDate: { type: Date },
      endDate: { type: Date },
      status: { type: String, enum: ['active', 'expired', 'cancelled'] },
    },
  },
  { timestamps: true, versionKey: false }
);

campusSchema.index({ name: 'text', code: 'text' });
campusSchema.index({ organizationId: 1, isActive: 1 });

export const Campus = mongoose.model<ICampus>('Campus', campusSchema);

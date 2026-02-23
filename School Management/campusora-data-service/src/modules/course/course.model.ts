import mongoose, { Document, Schema } from 'mongoose';

export interface ICourse extends Document {
  name: string;
  code: string;
  description?: string;
  hod?: mongoose.Types.ObjectId; // Head of Department
  organizationId: mongoose.Types.ObjectId;
  campus: mongoose.Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const courseSchema = new Schema<ICourse>(
  {
    name: {
      type: String,
      required: [true, 'Department name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
      index: true,
    },
    code: {
      type: String,
      required: [true, 'Department code is required'],
      uppercase: true,
      trim: true,
      index: true,
    },
    description: { 
      type: String, 
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    hod: {
      type: Schema.Types.ObjectId,
      ref: 'Teacher',
      index: true,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: [true, 'Organization is required'],
      index: true,
    },
    campus: {
      type: Schema.Types.ObjectId,
      ref: 'Campus',
      required: [true, 'Campus is required'],
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, versionKey: false }
);

// Compound unique index for department code per campus
courseSchema.index({ campus: 1, code: 1 }, { unique: true });
courseSchema.index({ campus: 1, isActive: 1 });
courseSchema.index({ organizationId: 1, isActive: 1 });
courseSchema.index({ name: 'text', code: 'text' });

export const Course = mongoose.model<ICourse>('Course', courseSchema);

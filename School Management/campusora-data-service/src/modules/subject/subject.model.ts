import mongoose, { Document, Schema } from 'mongoose';

export interface ISubject extends Document {
  name: string;
  code: string;
  description?: string;
  teacher?: mongoose.Types.ObjectId; // Assigned teacher
  class?: mongoose.Types.ObjectId; // Assigned class
  credits?: number;
  type?: 'Core' | 'Elective';
  organizationId: mongoose.Types.ObjectId;
  campus: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const subjectSchema = new Schema<ISubject>(
  {
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
      index: true,
    },
    code: {
      type: String,
      required: [true, 'Subject code is required'],
      uppercase: true,
      trim: true,
      index: true,
    },
    description: { 
      type: String, 
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    teacher: {
      type: Schema.Types.ObjectId,
      ref: 'Teacher',
      index: true,
    },
    class: {
      type: Schema.Types.ObjectId,
      ref: 'Class',
      index: true,
    },
    credits: {
      type: Number,
      min: 0,
      max: 10,
    },
    type: {
      type: String,
      enum: ['Core', 'Elective'],
      default: 'Core',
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
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Created by is required'],
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, versionKey: false }
);

// Compound unique index for subject code per campus
subjectSchema.index({ campus: 1, code: 1 }, { unique: true });
subjectSchema.index({ campus: 1, isActive: 1 });
subjectSchema.index({ organizationId: 1, isActive: 1 });
subjectSchema.index({ name: 'text', code: 'text' });
subjectSchema.index({ teacher: 1 });
subjectSchema.index({ class: 1 });

export const Subject = mongoose.model<ISubject>('Subject', subjectSchema);

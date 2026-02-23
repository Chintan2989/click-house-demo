import mongoose, { Document, Schema } from 'mongoose';

export interface ITeacher extends Document {
  name: string;
  user: mongoose.Types.ObjectId; // Reference to auth service user
  email: string;
  phone?: string;
  qualification?: string;
  experience?: number;
  salary?: number;
  organizationId: mongoose.Types.ObjectId;
  campus: mongoose.Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const teacherSchema = new Schema<ITeacher>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      unique: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, trim: true },
    qualification: { type: String, trim: true },
    experience: { type: Number, min: 0 },
    salary: { type: Number, min: 0 },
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

teacherSchema.index({ email: 1 });
teacherSchema.index({ campus: 1, isActive: 1 });
teacherSchema.index({ organizationId: 1, isActive: 1 });
teacherSchema.index({ name: 'text', subject: 'text' });
teacherSchema.index({ user: 1 });

export const Teacher = mongoose.model<ITeacher>('Teacher', teacherSchema);

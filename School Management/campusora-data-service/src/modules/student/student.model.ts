import mongoose, { Document, Schema } from 'mongoose';

export interface IStudent extends Document {
  name: string;
  email?: string;
  phone?: string;
  dateOfBirth?: Date;
  gender?: 'Male' | 'Female' | 'Other';
  bloodGroup?: string;
  grade: string;
  class?: mongoose.Types.ObjectId;
  enrollmentNumber?: string;
  parentName?: string;
  parentEmail: string;
  parentPhone?: string;
  address?: string;
  branch?: mongoose.Types.ObjectId;
  department?: mongoose.Types.ObjectId;
  documents?: {
    name: string;
    type: string;
    url: string;
    uploadedAt: Date;
  }[];
  organizationId: mongoose.Types.ObjectId;
  campus: mongoose.Types.ObjectId;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const studentSchema = new Schema<IStudent>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, trim: true },
    dateOfBirth: { type: Date },
    gender: { 
      type: String, 
      enum: ['Male', 'Female', 'Other'],
      trim: true 
    },
    bloodGroup: { type: String, trim: true },
    class: {
      type: Schema.Types.ObjectId,
      ref: 'Class',
      index: true,
    },
    grade: {
      type: String,
      required: [true, 'Grade is required'],
      trim: true,
      index: true,
    },
    enrollmentNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      index: true,
    },
    parentName: { type: String, trim: true },
    parentEmail: {
      type: String,
      required: [true, 'Parent email is required'],
      lowercase: true,
      trim: true,
    },
    parentPhone: { type: String, trim: true },
    address: { type: String, trim: true },
    branch: {
      type: Schema.Types.ObjectId,
      ref: 'Branch',
      index: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      index: true,
    },
    documents: [
      {
        name: { type: String, required: true },
        type: { type: String, required: true },
        url: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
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
    isVerified: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, versionKey: false }
);

studentSchema.index({ email: 1 });
studentSchema.index({ campus: 1, isActive: 1 });
studentSchema.index({ organizationId: 1, isActive: 1 });
studentSchema.index({ name: 'text', enrollmentNumber: 'text' });

export const Student = mongoose.model<IStudent>('Student', studentSchema);

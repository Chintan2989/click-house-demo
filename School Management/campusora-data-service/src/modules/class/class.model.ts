import mongoose, { Document, Schema } from 'mongoose';

export interface IClass extends Document {
  name: string;
  branch?: mongoose.Types.ObjectId; // Reference to Branch model
  department?: mongoose.Types.ObjectId; // Reference to Department (Course)
  classTeacher?: mongoose.Types.ObjectId;
  room?: string;
  maxCapacity: number;
  students: mongoose.Types.ObjectId[];
  organizationId: mongoose.Types.ObjectId;
  campus: mongoose.Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const classSchema = new Schema<IClass>(
  {
    name: {
      type: String,
      required: [true, 'Class name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
      index: true,
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: 'Branch',
      index: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Course', // References the Department (Course model)
      index: true,
    },
    classTeacher: {
      type: Schema.Types.ObjectId,
      ref: 'Teacher',
      index: true,
    },
    room: {
      type: String,
      trim: true,
      maxlength: [50, 'Room number cannot exceed 50 characters'],
    },
    maxCapacity: {
      type: Number,
      required: [true, 'Max capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      default: 40,
    },
    students: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Student',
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
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true, versionKey: false }
);

// Compound index for unique class-branch per campus
classSchema.index({ campus: 1, name: 1, branch: 1 });
classSchema.index({ campus: 1, isActive: 1 });
classSchema.index({ organizationId: 1, isActive: 1 });
classSchema.index({ name: 'text' });

export const Class = mongoose.model<IClass>('Class', classSchema);

import mongoose, { Document, Schema } from 'mongoose';

export interface IBranch extends Document {
  branchName: string;
  organizationId: mongoose.Types.ObjectId;
  campus: mongoose.Types.ObjectId;
  isActive: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const branchSchema = new Schema<IBranch>(
  {
    branchName: {
      type: String,
      required: [true, 'Branch/Division name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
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
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Created by is required'],
      index: true,
    },
  },
  { timestamps: true, versionKey: false }
);

// Compound unique index for branch name per campus
branchSchema.index({ campus: 1, branchName: 1 }, { unique: true });
branchSchema.index({ campus: 1, isActive: 1 });
branchSchema.index({ organizationId: 1, isActive: 1 });
branchSchema.index({ branchName: 'text' });

export const Branch = mongoose.model<IBranch>('Branch', branchSchema);

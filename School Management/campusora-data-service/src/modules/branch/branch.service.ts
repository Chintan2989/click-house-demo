import { Branch } from './branch.model';
import { createError } from '../../middleware/error.middleware';
import type { UserRole } from '../../middleware/auth.middleware';

interface BranchQuery {
  page?: number;
  limit?: number;
  search?: string;
  campusId?: string;
}

interface BranchData {
  branchName: string;
  organizationId: string;
  campus: string;
  createdBy: string;
}

export const getAllBranches = async (
  query: BranchQuery
) => {
  const { page = 1, limit = 10, search, campusId } = query;
  const filter: Record<string, unknown> = { isActive: true };

  if (campusId) {
    filter['campus'] = campusId;
  }

  if (search) filter['$text'] = { $search: search };

  const skip = (page - 1) * limit;
  const [branches, total] = await Promise.all([
    Branch.find(filter)
      .populate('campus', 'name code campusType')
      .skip(skip)
      .limit(limit)
      .sort({ branchName: 1 }),
    Branch.countDocuments(filter),
  ]);

  return { branches, total, page, limit, pages: Math.ceil(total / limit) };
};

export const getBranchById = async (
  id: string,
  role: UserRole
) => {
  const branch = await Branch.findOne({ _id: id, isActive: true })
    .populate('campus', 'name code campusType')
    .populate('createdBy', 'name email');
  
  if (!branch) throw createError('Branch/Division not found', 404);

  // TODO: Implement campus-based access control if needed

  return branch;
};

export const createBranch = async (data: BranchData) => {
  // Check if branch name already exists for this campus
  const existing = await Branch.findOne({ 
    branchName: data.branchName, 
    campus: data.campus,
    isActive: true 
  });
  
  if (existing) {
    throw createError('Branch/Division name already exists in this campus', 409);
  }
  
  return Branch.create(data);
};

export const updateBranch = async (
  id: string,
  data: Partial<BranchData>,
  role: UserRole
) => {
  const branch = await Branch.findOne({ _id: id, isActive: true });
  if (!branch) throw createError('Branch/Division not found', 404);

  // TODO: Implement campus-based access control if needed

  // If branch name is being updated, check for duplicates
  if (data.branchName) {
    const existing = await Branch.findOne({
      _id: { $ne: id },
      branchName: data.branchName,
      campus: branch.campus,
      isActive: true
    });
    if (existing) {
      throw createError('Branch/Division name already exists in this campus', 409);
    }
  }

  return Branch.findByIdAndUpdate(id, data, { new: true, runValidators: true })
    .populate('campus', 'name code campusType')
};

export const deleteBranch = async (
  id: string,
  role: UserRole
) => {
  const branch = await Branch.findOne({ _id: id, isActive: true });
  if (!branch) throw createError('Branch/Division not found', 404);

  // TODO: Implement campus-based access control if needed

  // Soft delete
  branch.isActive = false;
  await branch.save();
};

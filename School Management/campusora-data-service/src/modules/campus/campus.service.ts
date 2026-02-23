import { Campus } from './campus.model';
import { createError } from '../../middleware/error.middleware';
import { UserRole } from '../../middleware/auth.middleware';

interface CampusQuery {
  page?: number;
  limit?: number;
  search?: string;
  organizationId?: string;
}

interface CampusData {
  name: string;
  code: string;
  organizationId: string;
  campusType: 'school' | 'college' | 'tuition';
  address?: string;
  city?: string;
  phone?: string;
  email?: string;
  logo?: string;
  createdBy?: string;
}

// Build filter based on role and organization
const buildFilter = (role: UserRole, organizationId?: string, search?: string) => {
  const filter: Record<string, unknown> = { isActive: true };

  // Filter by organization if provided
  if (organizationId) {
    filter['organizationId'] = organizationId;
  }

  if (search) {
    filter['$text'] = { $search: search };
  }

  return filter;
};

export const getAllCampuses = async (
  role: UserRole,
  query: CampusQuery
) => {
  const { page = 1, limit = 10, search, organizationId } = query;
  const filter = buildFilter(role, organizationId, search);
  const skip = (page - 1) * limit;

  console.log('Campus filter:', filter);

  const [campuses, total] = await Promise.all([
    Campus.find(filter)
      .populate('organizationId', 'name code')
      .skip(skip)
      .limit(limit)
      .sort({ name: 1 }),
    Campus.countDocuments(filter),
  ]);

  return { campuses, total, page, limit, pages: Math.ceil(total / limit) };
};

export const getCampusById = async (
  id: string
) => {
  const campus = await Campus.findOne({ _id: id, isActive: true })
    .populate('organizationId', 'name code');
  if (!campus) throw createError('Campus not found', 404);

  // Access control can be added here if needed
  // For now, authenticated users can view any campus

  return campus;
};

export const createCampus = async (data: CampusData) => {
  console.log('Creating campus with data:', data);
  const existing = await Campus.findOne({ code: data.code.toUpperCase() });
  if (existing) throw createError('Campus code already exists', 409);
  return Campus.create(data);
};

export const updateCampus = async (id: string, data: Partial<CampusData>) => {
  const campus = await Campus.findByIdAndUpdate(
    id,
    { ...data },
    { new: true, runValidators: true }
  ).populate('organizationId', 'name code');
  if (!campus) throw createError('Campus not found', 404);
  return campus;
};

export const deleteCampus = async (id: string) => {
  const campus = await Campus.findByIdAndUpdate(id, { isActive: false }, { new: true });
  if (!campus) throw createError('Campus not found', 404);
};

export const getCampusByUserId = async (userId: string) => {
  const campus = await Campus.findOne({
    createdBy: userId,
  }).populate('organizationId', 'name code');
  return campus;
};

export const getCampusesByOrganization = async (organizationId: string) => {
  const campuses = await Campus.find({
    organizationId,
    isActive: true,
  }).sort({ name: 1 });
  return campuses;
};

interface SubscriptionData {
  planId: string;
  startDate: Date;
  endDate: Date;
  status: 'active' | 'expired' | 'cancelled';
}

export const updateCampusSubscription = async (
  campusId: string,
  subscriptionData: SubscriptionData
) => {
  const campus = await Campus.findByIdAndUpdate(
    campusId,
    { subscription: subscriptionData },
    { new: true, runValidators: true }
  );
  if (!campus) throw createError('Campus not found', 404);
  return campus;
};

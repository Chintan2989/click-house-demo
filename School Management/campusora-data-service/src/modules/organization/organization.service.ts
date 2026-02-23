import { Organization, IOrganization } from './organization.model';
import { createError } from '../../middleware/error.middleware';

interface CreateOrganizationData {
  name: string;
  code: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  website?: string;
  logo?: string;
  owner: string;
}

export const createOrganization = async (data: CreateOrganizationData): Promise<IOrganization> => {
  // Check if organization code already exists
  const existingOrg = await Organization.findOne({ code: data.code });
  if (existingOrg) {
    throw createError('Organization code already exists', 409);
  }

  // Check if email already exists
  const existingEmail = await Organization.findOne({ email: data.email });
  if (existingEmail) {
    throw createError('Organization email already exists', 409);
  }

  const organization = await Organization.create(data);
  return organization;
};

export const getOrganizationById = async (id: string): Promise<IOrganization> => {
  const organization = await Organization.findOne({ _id: id, isActive: true });
  if (!organization) {
    throw createError('Organization not found', 404);
  }
  return organization;
};

export const getOrganizationByOwner = async (ownerId: string): Promise<IOrganization | null> => {
  const organization = await Organization.findOne({ owner: ownerId, isActive: true });
  return organization;
};

export const getOrganizationByCode = async (code: string): Promise<IOrganization | null> => {
  const organization = await Organization.findOne({ code: code.toUpperCase(), isActive: true });
  return organization;
};

export const getAllOrganizations = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const [organizations, total] = await Promise.all([
    Organization.find({ isActive: true })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Organization.countDocuments({ isActive: true }),
  ]);

  return {
    organizations,
    total,
    page,
    limit,
    pages: Math.ceil(total / limit),
  };
};

export const updateOrganization = async (
  id: string,
  data: Partial<CreateOrganizationData>
): Promise<IOrganization> => {
  // If code is being updated, check if it's already taken
  if (data.code) {
    const existing = await Organization.findOne({ code: data.code, _id: { $ne: id } });
    if (existing) {
      throw createError('Organization code already exists', 409);
    }
  }

  console.log(id, 'Updating organization with data:', data);

  // If email is being updated, check if it's already taken
  if (data.email) {
    const existing = await Organization.findOne({ email: data.email, _id: { $ne: id } });
    if (existing) {
      throw createError('Organization email already exists', 409);
    }
  }

  const organization = await Organization.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!organization) {
    throw createError('Organization not found', 404);
  }

  return organization;
};

export const deactivateOrganization = async (id: string): Promise<IOrganization> => {
  const organization = await Organization.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true }
  );

  if (!organization) {
    throw createError('Organization not found', 404);
  }

  return organization;
};

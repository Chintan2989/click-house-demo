import { Course } from './course.model';
import { createError } from '../../middleware/error.middleware';
import type { UserRole } from '../../middleware/auth.middleware';

interface CourseQuery {
  page?: number;
  limit?: number;
  search?: string;
  campusId?: string;
}

interface CourseData {
  name: string;
  code: string;
  description?: string;
  hod?: string; // Head of Department (Teacher ID)
  organizationId: string;
  campus: string;
}

export const getAllCourses = async (
  query: CourseQuery
) => {
  const { page = 1, limit = 10, search, campusId } = query;
  const filter: Record<string, unknown> = { isActive: true, campus: new Object(campusId) };

  if (search) filter['$text'] = { $search: search };

  const skip = (page - 1) * limit;
  const [courses, total] = await Promise.all([
    Course.find(filter)
      .populate('hod', 'name email subject')
      .populate('campus', 'name code')
      .skip(skip)
      .limit(limit)
      .sort({ name: 1 }),
    Course.countDocuments(filter),
  ]);

  return { courses, total, page, limit, pages: Math.ceil(total / limit) };
};

export const getCourseById = async (
  id: string,
  role: UserRole
) => {
  const course = await Course.findOne({ _id: id, isActive: true })
    .populate('hod', 'name email subject')
    .populate('campus', 'name code');
  if (!course) throw createError('Department not found', 404);

  // TODO: Implement campus-based access control if needed

  return course;
};

export const createCourse = async (data: CourseData) => {
  // Check if code already exists for this campus
  const existing = await Course.findOne({ 
    code: data.code.toUpperCase(), 
    campus: data.campus,
    isActive: true 
  });
  if (existing) throw createError('Department code already exists in this campus', 409);
  
  return Course.create({
    ...data,
    code: data.code.toUpperCase()
  });
};

export const updateCourse = async (
  id: string,
  data: Partial<CourseData>,
  role: UserRole
) => {
  const course = await Course.findOne({ _id: id, isActive: true });
  if (!course) throw createError('Department not found', 404);

  // TODO: Implement campus-based access control if needed

  // If code is being updated, check for duplicates
  if (data.code) {
    const existing = await Course.findOne({
      _id: { $ne: id },
      code: data.code.toUpperCase(),
      campus: course.campus,
      isActive: true
    });
    if (existing) throw createError('Department code already exists in this campus', 409);
    data.code = data.code.toUpperCase();
  }

  return Course.findByIdAndUpdate(id, data, { new: true, runValidators: true })
    .populate('hod', 'name email subject')
    .populate('campus', 'name code');
};

export const deleteCourse = async (
  id: string,
  role: UserRole
) => {
  const course = await Course.findOne({ _id: id, isActive: true });
  if (!course) throw createError('Department not found', 404);

  // TODO: Implement campus-based access control if needed

  await Course.findByIdAndUpdate(id, { isActive: false });
};

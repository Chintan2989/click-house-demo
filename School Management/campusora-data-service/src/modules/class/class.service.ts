import { Class } from './class.model';
import { createError } from '../../middleware/error.middleware';
import type { UserRole } from '../../middleware/auth.middleware';

interface ClassQuery {
  page?: number;
  limit?: number;
  search?: string;
  campusId?: string;
  name?: string;
  branch?: string;
  division?: string; // For backward compatibility in controller
  department?: string;
}

interface ClassData {
  name: string;
  branch: string;
  department?: string;
  classTeacher?: string;
  room?: string;
  maxCapacity: number;
  organizationId: string;
  campus: string;
}

export const getAllClasses = async (
  query: ClassQuery
) => {
  const { page = 1, limit = 10, search, campusId, name, branch, department } = query;
  const filter: Record<string, unknown> = { isActive: true };
  
  if (campusId) filter['campus'] = campusId;
  if (name) filter['name'] = name;
  if (branch) filter['branch'] = branch;
  if (department) filter['department'] = department;
  if (search) filter['$text'] = { $search: search };

  const skip = (page - 1) * limit;
  const [classes, total] = await Promise.all([
    Class.find(filter)
      .populate('campus', 'name code')
      .populate('branch', 'branchName')
      .populate('department', 'name code')
      .populate('classTeacher', 'name email')
      .populate('students', 'name email')
      .skip(skip)
      .limit(limit)
      .sort({ name: 1 })
      .lean(),
    Class.countDocuments(filter),
  ]);

  return { classes, total, page, limit, pages: Math.ceil(total / limit) };
};

export const getClassById = async (
  id: string,
  role: UserRole
) => {
  const classDoc = await Class.findOne({ _id: id, isActive: true })
    .populate('campus', 'name code')
    .populate('branch', 'branchName')
    .populate('department', 'name code')
    .populate('classTeacher', 'name email subject')
    .populate({
      path: 'students',
      select: 'name email grade enrollmentNumber',
      options: { strictPopulate: false }
    })
    .lean();

  if (!classDoc) throw createError('Class not found', 404);

  // TODO: Implement campus-based access control if needed

  return classDoc;
};

export const createClass = async (data: ClassData) => {
  // Check if class with same name and branch already exists in the campus
  const existing = await Class.findOne({
    campus: data.campus,
    name: data.name,
    branch: data.branch,
    isActive: true,
  });

  if (existing) {
    throw createError(`Class ${data.name} Branch ${data.branch} already exists in this campus`, 409);
  }

  const newClass = await Class.create(data);
  return Class.findById(newClass._id)
    .populate('campus', 'name code')
    .populate('branch', 'branchName')
    .populate('department', 'name code')
    .populate('classTeacher', 'name email')
    .populate({
      path: 'students',
      select: 'name email grade enrollmentNumber',
      options: { strictPopulate: false }
    })
    .lean();
};

export const updateClass = async (
  id: string,
  data: Partial<ClassData>,
  role: UserRole
) => {
  const classDoc = await Class.findOne({ _id: id, isActive: true });
  if (!classDoc) throw createError('Class not found', 404);

  // TODO: Implement campus-based access control if needed

  // If updating name or branch, check for duplicates
  if (data.name || data.branch) {
    const checkName = data.name || classDoc.name;
    const checkBranch = data.branch || classDoc.branch;

    const existing = await Class.findOne({
      _id: { $ne: id },
      campus: classDoc.campus,
      name: checkName,
      branch: checkBranch,
      isActive: true,
    });

    if (existing) {
      throw createError(`Class ${checkName} Branch ${checkBranch} already exists in this campus`, 409);
    }
  }

  return Class.findByIdAndUpdate(id, data, { new: true, runValidators: true })
    .populate('campus', 'name code')
    .populate('branch', 'branchName')
    .populate('department', 'name code')
    .populate('classTeacher', 'name email')
    .populate({
      path: 'students',
      select: 'name email grade enrollmentNumber',
      options: { strictPopulate: false }
    })
    .lean();
};

export const deleteClass = async (
  id: string,
  role: UserRole
) => {
  const classDoc = await Class.findOne({ _id: id, isActive: true });
  if (!classDoc) throw createError('Class not found', 404);

  // TODO: Implement campus-based access control if needed

  await Class.findByIdAndUpdate(id, { isActive: false });
};

export const addStudentToClass = async (
  classId: string,
  studentId: string,
  role: UserRole
) => {
  const classDoc = await Class.findOne({ _id: classId, isActive: true });
  if (!classDoc) throw createError('Class not found', 404);

  // TODO: Implement campus-based access control if needed

  // Check if class is at max capacity
  if (classDoc.students.length >= classDoc.maxCapacity) {
    throw createError('Class is at maximum capacity', 400);
  }

  // Check if student is already in the class
  if (classDoc.students.some((s) => s.toString() === studentId)) {
    throw createError('Student is already in this class', 400);
  }

  classDoc.students.push(studentId as any);
  await classDoc.save();

  return Class.findById(classId)
    .populate('campus', 'name code')
    .populate('branch', 'branchName')
    .populate('department', 'name code')
    .populate('classTeacher', 'name email')
    .populate({
      path: 'students',
      select: 'name email grade enrollmentNumber',
      options: { strictPopulate: false }
    })
    .lean();
};

export const removeStudentFromClass = async (
  classId: string,
  studentId: string,
  role: UserRole
) => {
  const classDoc = await Class.findOne({ _id: classId, isActive: true });
  if (!classDoc) throw createError('Class not found', 404);

  // TODO: Implement campus-based access control if needed

  classDoc.students = classDoc.students.filter((s) => s.toString() !== studentId);
  await classDoc.save();

  return Class.findById(classId)
    .populate('campus', 'name code')
    .populate('branch', 'branchName')
    .populate('department', 'name code')
    .populate('classTeacher', 'name email')
    .populate({
      path: 'students',
      select: 'name email grade enrollmentNumber',
      options: { strictPopulate: false }
    })
    .lean();
};

export const getClassStats = async (
  campusId?: string
) => {
  const filter: Record<string, unknown> = { isActive: true };
  if (campusId) filter['campus'] = campusId;

  const classes = await Class.find(filter);

  const totalClasses = classes.length;
  const totalSections = classes.length;
  const totalStudents = classes.reduce((sum, c) => sum + c.students.length, 0);
  const roomsUsed = new Set(classes.filter(c => c.room).map(c => c.room)).size;

  return {
    totalClasses,
    totalSections,
    totalStudents,
    roomsUsed,
  };
};

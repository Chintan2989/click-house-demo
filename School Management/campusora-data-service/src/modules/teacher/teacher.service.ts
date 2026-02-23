import { Teacher } from './teacher.model';
import { Campus } from '../campus/campus.model';
import { createError } from '../../middleware/error.middleware';
import type { UserRole } from '../../middleware/auth.middleware';
import { 
  generateStrongPassword, 
  createTeacherUser, 
  sendTeacherEmail,
  checkUserExists 
} from '../../services/authService';

interface TeacherQuery {
  page?: number;
  limit?: number;
  subject?: string;
  search?: string;
  campusId?: string;
}

interface TeacherData {
  name: string;
  email: string;
  phone?: string;
  user?: string; // Auth service user ID
  subject: string;
  qualification?: string;
  experience?: number;
  salary?: number;
  organizationId: string;
  campus: string;
}

export const getAllTeachers = async (
  query: TeacherQuery
) => {
  const { page = 1, limit = 10, subject, search, campusId } = query;
  const filter: Record<string, unknown> = { isActive: true };
  
  if (campusId) {
    filter['campus'] = campusId;
  }

  if (subject) filter['subject'] = subject;
  if (search) filter['$text'] = { $search: search };

  const skip = (page - 1) * limit;
  console.log('Teacher filter:', JSON.stringify(filter));
  const [teachers, total] = await Promise.all([
    Teacher.find(filter).populate('campus', 'name code').skip(skip).limit(limit).sort({ name: 1 }),
    Teacher.countDocuments(filter),
  ]);

  return { teachers, total, page, limit, pages: Math.ceil(total / limit) };
};

export const getTeacherById = async (
  id: string
) => {
  const teacher = await Teacher.findOne({ _id: id, isActive: true }).populate('campus', 'name code');
  if (!teacher) throw createError('Teacher not found', 404);

  // Simplified access control
  return teacher;
};

export const getTeacherByUserId = async (
  userId: string
) => {
  console.log('Fetching teacher with user ID:', userId);
  const teacher = await Teacher.findOne({ user: userId, isActive: true });
  if (!teacher) throw createError('Teacher not found', 404);

  return teacher;
}

export const createTeacher = async (data: TeacherData) => {
  // Check if teacher with this email already exists
  const existingTeacher = await Teacher.findOne({ email: data.email });
  if (existingTeacher) throw createError('Teacher with this email already exists', 409);

  // Get campus information
  const campus = await Campus.findById(data.campus);
  if (!campus) throw createError('Campus not found', 404);
  
  // Set organization ID from campus
  data.organizationId = campus.organizationId.toString();

  // Check if user account exists
  const userExists = await checkUserExists(data.email);
  let password: string | undefined;

  if (userExists) {
    // User exists - just send the email
    try {
      sendTeacherEmail(data.email, campus.name);
    } catch (error) {
      console.error('Error sending email to existing teacher:', error);
      // Don't fail the teacher creation if email fails
    }
  } else {
    // User doesn't exist - create account with random password
    password = generateStrongPassword();
    try {
      const user = await createTeacherUser({
        name: data.name,
        email: data.email,
        password,
        role: 'teacher',
      });

      data.user = user.user._id; // Link teacher to auth service user
      
      // Send welcome email with credentials
      sendTeacherEmail(data.email, campus.name, password);
    } catch (error: any) {
      if (error.response?.status === 409) {
        // User was created between our check and now
        sendTeacherEmail(data.email, campus.name);
      } else {
        console.error('Error creating teacher user account:', error);
        // Don't fail teacher creation if auth service fails
      }
    }
  }

  // Create teacher record in database
  const teacher = await Teacher.create(data);
  return teacher;
};

export const updateTeacher = async (
  id: string,
  data: Partial<TeacherData>,
  role: UserRole
) => {
  const teacher = await Teacher.findOne({ _id: id, isActive: true });
  if (!teacher) throw createError('Teacher not found', 404);

  // Simplified access control
  return Teacher.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate('campus', 'name code');
};

export const deleteTeacher = async (
  id: string,
  role: UserRole
) => {
  const teacher = await Teacher.findOne({ _id: id, isActive: true });
  if (!teacher) throw createError('Teacher not found', 404);

  // Simplified access control
  await Teacher.findByIdAndUpdate(id, { isActive: false });
};

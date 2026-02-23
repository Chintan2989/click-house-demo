import { Student } from './student.model';
import { Campus } from '../campus/campus.model';
import { Course } from '../course/course.model';
import { createError } from '../../middleware/error.middleware';
import type { UserRole } from '../../middleware/auth.middleware';
import axios from 'axios';
import { 
  generateStrongPassword, 
  createStudentUser,
  createParentUser, 
  sendStudentEmail,
  sendParentEmail,
  checkUserExists 
} from '../../services/authService';
import { Class } from '../class/class.model';

interface StudentQuery {
  page?: number;
  limit?: number;
  grade?: string;
  search?: string;
  campusId?: string;
}

interface StudentData {
  name: string;
  email?: string;
  phone?: string;
  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'other';
  bloodGroup?: string;
  grade: string;
  enrollmentNumber?: string;
  parentName?: string;
  parentEmail: string;
  parentPhone?: string;
  address?: string;
  department?: string;
  organizationId: string;
  campus: string;
}

export const getAllStudents = async (
  role: UserRole,
  userId: string,
  query: StudentQuery
) => {
  const { page = 1, limit = 10, grade, search, campusId } = query;
  const filter: Record<string, unknown> = { isActive: true };
  
  if (campusId) {
    filter['campus'] = campusId;
  }

  if (grade) filter['grade'] = grade;
  if (search) filter['$text'] = { $search: search };

  const skip = (page - 1) * limit;
  const [students, total] = await Promise.all([
    Student.find(filter)
      .populate('campus', 'name code')
      .populate('department', 'name code')
      .populate('branch', 'branchName')
      .populate('department', 'name code')
      .skip(skip).limit(limit).sort({ name: 1 }),
    Student.countDocuments(filter),
  ]);

  return { students, total, page, limit, pages: Math.ceil(total / limit) };
};

export const getStudentById = async (
  id: string,
  role: UserRole,
  userId: string
) => {
  const student = await Student.findOne({ _id: id, isActive: true })
    .populate('campus', 'name code')
    .populate('branch', 'branchName')
    .populate('department', 'name code')
    .populate('class', 'name division branch department');
  if (!student) throw createError('Student not found', 404);

  if (role === 'superadmin') return student;

  if (role === 'student') {
    if (id !== userId) throw createError('Access denied. You can only view your own record.', 403);
    return student;
  }

  // For admin/teacher/parent - simplified access control
  return student;
};

// Generate enrollment number in format: YYSSSDDDNNNNN
// YY = last two digits of current year
// SSS = campus code (4 digits)
// DDD = department code (4 digits)
// NNNNN = student count in department (5 digits with leading zeros)
const generateEnrollmentNumber = async (campusId: string, departmentId: string): Promise<string> => {
  // Get current year (last 2 digits)
  const currentYear = new Date().getFullYear();
  const yearPart = currentYear.toString().slice(-2);

  // Get campus code
  const campus = await Campus.findById(campusId);
  if (!campus) throw createError('Campus not found', 404);
  const campusCode = campus.code.toString().padStart(4, '0').slice(0, 4);

  // Get department code
  const department = await Course.findById(departmentId);
  if (!department) throw createError('Department not found', 404);
  const deptCode = department.code.toString().padStart(4, '0').slice(0, 4);

  // Count students in this department
  const studentCount = await Student.countDocuments({ 
    campus: campusId, 
    department: departmentId,
    isActive: true 
  });
  const countPart = (studentCount + 1).toString().padStart(5, '0');

  console.log("Campus code:", campusCode, "Department code:", deptCode, "Student count:", studentCount);

  return `${yearPart}${campusCode}${deptCode}${countPart}`;
};

export const createStudent = async (data: StudentData) => {
  // Check if student email exists and is already used
  if (data.email) {
    const existing = await Student.findOne({ email: data.email });
    if (existing) throw createError('Student with this email already exists', 409);
  }
  
  // Get campus information
  const campus = await Campus.findById(data.campus);
  if (!campus) throw createError('Campus not found', 404);
  
  // Set organization ID from campus
  data.organizationId = campus.organizationId.toString();

  // Validate department if provided
  if (data.department) {
    const department = await Course.findById(data.department);
    if (!department) throw createError('Department not found', 404);
    
    // Generate enrollment number
    data.enrollmentNumber = await generateEnrollmentNumber(data.campus, data.department);
  }

  // Create student record in database (don't create user accounts yet)
  const student = await Student.create(data);
  return student;
};

export const updateStudent = async (
  id: string,
  data: Partial<StudentData>,
  role: UserRole
) => {
  const student = await Student.findOne({ _id: id, isActive: true });
  if (!student) throw createError('Student not found', 404);

  // Simplified access control - superadmin can update any, others need proper campus check
  if (role !== 'superadmin') {
    // TODO: Add campus-level access control if needed
  }

  return Student.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate('campus', 'name code');
};

export const deleteStudent = async (
  id: string,
  role: UserRole
) => {
  const student = await Student.findOne({ _id: id, isActive: true });
  if (!student) throw createError('Student not found', 404);

  // Simplified access control
  if (role !== 'superadmin') {
    // TODO: Add campus-level access control if needed
  }

  await Student.findByIdAndUpdate(id, { isActive: false });
};

// OTP storage (in-memory - consider using Redis in production)
interface OTPData {
  parentOtp: string;
  studentOtp?: string;  // Only if student has email
  parentPassword: string;  // Store password to send after verification
  studentPassword: string;  // Store password to send after verification
  expiresAt: Date;
  parentVerified: boolean;
  studentVerified: boolean;
  studentHasEmail: boolean;
}

const otpStore = new Map<string, OTPData>();

// Generate 6-digit OTP
const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Upload student document
export const uploadStudentDocument = async (
  studentId: string,
  file: { name: string; type: string; url: string }
) => {
  const student = await Student.findById(studentId);
  if (!student) throw createError('Student not found', 404);

  // Add document to student's documents array
  if (!student.documents) {
    student.documents = [];
  }

  student.documents.push({
    name: file.name,
    type: file.type,
    url: file.url,
    uploadedAt: new Date(),
  });

  await student.save();
  return student;
};

// Confirm student and send OTP (credentials will be sent after OTP verification)
export const confirmStudent = async (studentId: string) => {
  const student = await Student.findById(studentId).populate('campus', 'name');
  if (!student) throw createError('Student not found', 404);

  const campus = student.campus as any;
  const campusName = campus.name;
  const campusId = campus._id.toString();

  // Create parent user account (don't send credentials yet - will send after OTP verification)
  const parentPassword = generateStrongPassword();
  try {
    const parentUserExists = await checkUserExists(student.parentEmail);
    
    if (!parentUserExists) {
      await createParentUser({
        name: student.parentName || 'Parent',
        email: student.parentEmail,
        password: parentPassword,
        role: 'parent',
      });
    }
  } catch (error) {
    console.error('Error creating parent user account:', error);
    // Continue even if parent user creation fails
  }

  // Always create student user account (email is optional, don't send credentials yet)
  const studentPassword = generateStrongPassword();
  try {
    if (student.email) {
      // Student has email - check if user exists
      const studentUserExists = await checkUserExists(student.email);
      if (studentUserExists) {
        console.log('Student user already exists with email:', student.email);
      } else {
        await createStudentUser({
          name: student.name,
          email: student.email,
          password: studentPassword,
          role: 'student',
          enrollmentNumber: student.enrollmentNumber,
        });
      }
    } else {
      // Student has no email - create user with enrollment number as identifier
      await createStudentUser({
        name: student.name,
        // email is optional, don't include if not present
        password: studentPassword,
        role: 'student',
        enrollmentNumber: student.enrollmentNumber,
      });
    }
  } catch (error) {
    console.error('Error creating student user account:', error);
    // Continue even if student user creation fails
  }

  // Generate OTPs
  const parentOtp = generateOTP();
  const studentOtp = student.email ? generateOTP() : undefined;
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // Store OTPs and passwords (passwords will be sent after OTP verification)
  otpStore.set(studentId, { 
    parentOtp, 
    studentOtp,
    parentPassword,
    studentPassword,
    expiresAt, 
    parentVerified: false,
    studentVerified: !student.email, // Auto-verified if no email
    studentHasEmail: !!student.email,
  });

  // Send OTP to parent email
  try {
      sendOTPEmail(student.parentEmail, parentOtp, student.name);
  } catch (error) {
    console.error('Error sending OTP email to parent:', error);
    throw createError('Failed to send OTP email to parent', 500);
  }

  // Send OTP to student email if exists
  if (student.email && studentOtp) {
    try {
      sendOTPEmail(student.email, studentOtp, student.name);
    } catch (error) {
      console.error('Error sending OTP email to student:', error);
      throw createError('Failed to send OTP email to student', 500);
    }
  }

  return { 
    message: student.email 
      ? 'OTP sent to both parent and student emails. Credentials will be sent after verification.'
      : 'OTP sent to parent email. Credentials will be sent after verification.', 
    parentEmail: student.parentEmail,
    studentEmail: student.email,
    requiresBothOTPs: !!student.email,
  };
};

// Verify student OTP (supports dual OTP verification)
export const verifyStudentOTP = async (
  studentId: string, 
  parentOtp?: string,
  studentOtp?: string
) => {
  const student = await Student.findById(studentId);
  if (!student) throw createError('Student not found', 404);

  const storedOTP = otpStore.get(studentId);
  if (!storedOTP) {
    throw createError('OTP not found or expired. Please request a new one.', 400);
  }

  if (storedOTP.expiresAt < new Date()) {
    otpStore.delete(studentId);
    throw createError('OTP has expired. Please request a new one.', 400);
  }

  console.log("Stored OTP data:", storedOTP);

  // Verify parent OTP
  if (parentOtp) {
    if (storedOTP.parentOtp !== parentOtp) {
      throw createError('Invalid parent OTP', 400);
    }
    storedOTP.parentVerified = true;
  }

  // Verify student OTP (if student has email)
  if (storedOTP.studentHasEmail && studentOtp) {
    if (storedOTP.studentOtp !== studentOtp) {
      throw createError('Invalid student OTP', 400);
    }
    storedOTP.studentVerified = true;
  }

  // Check if both OTPs are verified (if student has email, both required)
  const allVerified = storedOTP.parentVerified && storedOTP.studentVerified;
  
  if (!allVerified) {
    // Update the stored OTP data
    otpStore.set(studentId, storedOTP);
    
    return { 
      message: 'OTP verified', 
      parentVerified: storedOTP.parentVerified,
      studentVerified: storedOTP.studentVerified,
      allVerified: false,
      requiresBothOTPs: storedOTP.studentHasEmail,
    };
  }

  // Mark as verified
  student.isVerified = true;
  await student.save();

  // Get campus info for email
  const campus = student.campus as any;
  const campusName = campus?.name || 'Campus';

  // Mark student user as verified via auth service
  // Use email if available, otherwise use enrollment number
  try {
    if (student.email) {
      await markUserAsVerified(student.email, undefined);
    } else if (student.enrollmentNumber) {
      await markUserAsVerified(undefined, student.enrollmentNumber);
    }
  } catch (error) {
    console.error('Error marking student user as verified:', error);
  }

  // Mark parent user as verified via auth service
  try {
    await markUserAsVerified(student.parentEmail, undefined);
  } catch (error) {
    console.error('Error marking parent user as verified:', error);
  }

  // add student in class
  if (student.class) {
    const classDoc = await Class.findById(student.class);
    if (classDoc) {
      if (!classDoc.students.includes(student._id)) {
        classDoc.students.push(student._id);
        await classDoc.save();
      }
    } else {
      console.error('Class not found for student:', student.class);
    }
  }

  // Send credential emails after successful verification
  try {
    // Send parent credentials email
    sendParentEmail(
      student.parentEmail, 
      campusName, 
      storedOTP.parentPassword, 
      student.name
    );

    // Send student credentials email (if student has email)
    if (student.email) {
      sendStudentEmail(
        student.email, 
        campusName, 
        storedOTP.studentPassword
      );
    } else {
      sendStudentEmail(
        student.parentEmail, 
        campusName, 
        storedOTP.studentPassword
      );
    }
  } catch (error) {
    console.error('Error sending credential emails:', error);
    // Don't throw error - verification was successful, just log email failure
  }

  // Clear OTP and passwords from memory
  otpStore.delete(studentId);

  return { 
    message: 'Student verified successfully and credentials sent', 
    enrollmentNumber: student.enrollmentNumber,
    allVerified: true,
  };
};

// Helper function to send OTP email via auth service
const sendOTPEmail = async (email: string, otp: string, studentName: string): Promise<void> => {
  const authClient = axios.create({
    baseURL: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
    headers: {
      'Content-Type': 'application/json',
      'x-internal-secret': process.env.INTERNAL_SECRET || '',
    },
    timeout: 10000,
  });

  await authClient.post('/api/users/send-otp-email', {
    email,
    otp,
    studentName,
  });
};

// Helper function to mark user as verified via auth service
const markUserAsVerified = async (email?: string, enrollmentNumber?: string): Promise<void> => {
  const authClient = axios.create({
    baseURL: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
    headers: {
      'Content-Type': 'application/json',
      'x-internal-secret': process.env.INTERNAL_SECRET || '',
    },
    timeout: 10000,
  });

  await authClient.patch(`/api/users/verify`, { email, enrollmentNumber });
};

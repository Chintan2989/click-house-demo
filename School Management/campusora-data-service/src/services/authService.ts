import axios from 'axios';
import { env } from '../config/env';

const authClient = axios.create({
  baseURL: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
  headers: {
    'Content-Type': 'application/json',
    'x-internal-secret': env.internalSecret,
  },
  timeout: 10000,
});

interface CreateTeacherUserPayload {
  name: string;
  email: string;
  password: string;
  role: 'teacher';
}

interface CreateStudentUserPayload {
  name: string;
  email?: string;  // Optional email
  password: string;
  role: 'student';
  enrollmentNumber?: string;
}

interface CreateParentUserPayload {
  name: string;
  email: string;
  password: string;
  role: 'parent';
}

interface UserResponse {
  success: boolean;
  data: {
    user?: {
      _id: string;
      name: string;
      email: string;
      role: string;
    };
    exists?: boolean;
  };
}

/**
 * Generate a strong random password
 */
export const generateStrongPassword = (): string => {
  const length = 12;
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*';
  const allChars = uppercase + lowercase + numbers + symbols;
  
  let password = '';
  // Ensure at least one of each type
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += symbols[Math.floor(Math.random() * symbols.length)];
  
  // Fill the rest randomly
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
};

/**
 * Check if a user exists by email
 */
export const checkUserExists = async (email: string): Promise<boolean> => {
  try {
    const response = await authClient.get<UserResponse>(`/api/users/check?email=${email}`);
    return response.data.data?.exists || false;
  } catch (error) {
    console.error('Error checking user existence:', error);
    return false;
  }
};

/**
 * Create a teacher user account in auth service
 * Returns the user object and whether it's a new user
 */
export const createTeacherUser = async (
  data: CreateTeacherUserPayload
): Promise<{ user: any; isNew: boolean; password?: string }> => {
  try {
    const response = await authClient.post<UserResponse>('/api/users/create-teacher', data);
    return {
      user: response.data.data?.user,
      isNew: true,
      password: data.password,
    };
  } catch (error: any) {
    if (error.response?.status === 409) {
      // User already exists
      return {
        user: error.response.data.data?.user,
        isNew: false,
      };
    }
    throw error;
  }
};

/**
 * Add school to existing teacher user
 */
export const addSchoolToUser = async (
  userId: string,
  schoolId: string
): Promise<void> => {
  await authClient.patch(`/api/users/${userId}/add-school`, { schoolId });
};

/**
 * Send teacher onboarding email
 */
export const sendTeacherEmail = async (
  email: string,
  schoolName: string,
  password?: string
): Promise<void> => {
  await authClient.post('/api/users/send-teacher-email', {
    email,
    schoolName,
    password,
  });
};

/**
 * Create a student user account in auth service
 * Returns the user object and whether it's a new user
 */
export const createStudentUser = async (
  data: CreateStudentUserPayload
): Promise<{ user: any; isNew: boolean; password?: string }> => {
  try {
    const response = await authClient.post<UserResponse>('/api/users/create-student', data);
    return {
      user: response.data.data?.user,
      isNew: true,
      password: data.password,
    };
  } catch (error: any) {
    if (error.response?.status === 409) {
      // User already exists
      return {
        user: error.response.data.data?.user,
        isNew: false,
      };
    }
    throw error;
  }
};

/**
 * Send student onboarding email
 */
export const sendStudentEmail = async (
  email: string,
  schoolName: string,
  password?: string
): Promise<void> => {
  await authClient.post('/api/users/send-student-email', {
    email,
    schoolName,
    password,
  });
};

/**
 * Create a parent user account in auth service
 * Returns the user object and whether it's a new user
 */
export const createParentUser = async (
  data: CreateParentUserPayload
): Promise<{ user: any; isNew: boolean; password?: string }> => {
  try {
    const response = await authClient.post<UserResponse>('/api/users/create-parent', data);
    return {
      user: response.data.data?.user,
      isNew: true,
      password: data.password,
    };
  } catch (error: any) {
    if (error.response?.status === 409) {
      // User already exists
      return {
        user: error.response.data.data?.user,
        isNew: false,
      };
    }
    throw error;
  }
};

/**
 * Send parent onboarding email
 */
export const sendParentEmail = async (
  email: string,
  schoolName: string,
  password: string,
  studentName: string
): Promise<void> => {
  await authClient.post('/api/users/send-parent-email', {
    email,
    schoolName,
    password,
    studentName,
  });
};

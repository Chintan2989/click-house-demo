export interface ITeacher {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  qualification: string;
  experience: number;
  salary?: number;
  isActive: boolean;
}

export interface ITeacherQuery {
  page?: number;
  limit?: number;
  subject?: string;
  search?: string;
}

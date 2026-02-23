import { z } from 'zod';

export const createTeacherSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    phone: z.string().optional(),
    subject: z.string().min(1, 'Subject is required'),
    qualification: z.string().min(1, 'Qualification is required'),
    experience: z.number().min(0).max(50),
    salary: z.number().min(0).optional(),
  }),
});

export const updateTeacherSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    subject: z.string().optional(),
    qualification: z.string().optional(),
    experience: z.number().min(0).max(50).optional(),
    salary: z.number().min(0).optional(),
    isActive: z.boolean().optional(),
  }),
});

export type CreateTeacherInput = z.infer<typeof createTeacherSchema>['body'];
export type UpdateTeacherInput = z.infer<typeof updateTeacherSchema>['body'];

import { z } from 'zod';

export const createEmployeeSchema = z.object({
  body: z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Invalid email address'),
    phone: z.string().optional(),
    dateOfBirth: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)').optional()),
    gender: z.string().optional(),
    joinDate: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)').optional()),
    designation: z.string().min(1, 'Designation is required'),
    baseSalary: z.number().positive('Base salary must be positive'),
    departmentId: z.string().uuid('Invalid department ID format'),
    managerId: z.string().uuid('Invalid manager ID format').optional().nullable(),
  }),
});

export const updateEmployeeSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    dateOfBirth: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)').optional()),
    gender: z.string().optional(),
    status: z.enum(['ACTIVE', 'INACTIVE', 'TERMINATED', 'ON_LEAVE']).optional(),
    designation: z.string().min(1).optional(),
    baseSalary: z.number().positive().optional(),
    departmentId: z.string().uuid().optional(),
    managerId: z.string().uuid().optional().nullable(),
  }),
});

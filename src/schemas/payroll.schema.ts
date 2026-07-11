import { z } from 'zod';

export const generatePayrollSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Invalid employee ID format'),
    month: z.number().int().min(1).max(12, 'Month must be between 1 and 12'),
    year: z.number().int().min(2020, 'Year must be 2020 or greater'),
    allowances: z.number().nonnegative().optional(),
    deductions: z.number().nonnegative().optional(),
  }),
});

export const updatePayrollSchema = z.object({
  body: z.object({
    status: z.enum(['PENDING', 'PAID', 'FAILED']),
    paymentDate: z.string().datetime().optional().nullable(),
  }),
});

import { z } from 'zod';

export const applyLeaveSchema = z.object({
  body: z.object({
    leaveType: z.enum(['SICK', 'CASUAL', 'ANNUAL', 'MATERNITY', 'PATERNITY', 'UNPAID']),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid start date format (YYYY-MM-DD)'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid end date format (YYYY-MM-DD)'),
    reason: z.string().min(5, 'Reason must be at least 5 characters long'),
  }),
});

export const reviewLeaveSchema = z.object({
  body: z.object({
    status: z.enum(['APPROVED', 'REJECTED']),
    comments: z.string().optional(),
  }),
});

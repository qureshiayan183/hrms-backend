import { z } from 'zod';

export const logAttendanceSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Invalid employee ID format'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
    clockIn: z.string().datetime('Clock-in must be an ISO string'),
    clockOut: z.string().datetime('Clock-out must be an ISO string').optional(),
    status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'HALF_DAY']).optional(),
  }),
});

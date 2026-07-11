import { Router } from 'express';
import {
  clockIn,
  clockOut,
  logAttendanceManually,
  getMyAttendance,
  getEmployeeAttendance,
} from '../controllers/attendance.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { restrictTo } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { logAttendanceSchema } from '../schemas/attendance.schema';

const router = Router();

router.use(authMiddleware);

// Clock-in / clock-out routes
router.post('/clock-in', clockIn);
router.post('/clock-out', clockOut);

// Fetch own attendance logs
router.get('/me', getMyAttendance);

// Fetch other employee logs (restricted roles)
router.get('/employee/:employeeId', restrictTo('ADMIN', 'HR', 'MANAGER'), getEmployeeAttendance);

// Log manual attendance (Admin/HR only)
router.post('/log', restrictTo('ADMIN', 'HR'), validate(logAttendanceSchema), logAttendanceManually);

export default router;

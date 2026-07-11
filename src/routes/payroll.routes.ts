import { Router } from 'express';
import {
  generatePayroll,
  updatePayroll,
  getMyPayrolls,
  getAllPayrolls,
} from '../controllers/payroll.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { restrictTo } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { generatePayrollSchema, updatePayrollSchema } from '../schemas/payroll.schema';

const router = Router();

router.use(authMiddleware);

// Employee route
router.get('/me', getMyPayrolls);

// Admin/HR only routes
router.get('/', restrictTo('ADMIN', 'HR'), getAllPayrolls);
router.post('/generate', restrictTo('ADMIN', 'HR'), validate(generatePayrollSchema), generatePayroll);
router.patch('/:id', restrictTo('ADMIN', 'HR'), validate(updatePayrollSchema), updatePayroll);

export default router;

import { Router } from 'express';
import {
  createEmployee,
  getAllEmployees,
  getEmployee,
  updateEmployee,
  deleteEmployee,
} from '../controllers/employee.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { restrictTo } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { createEmployeeSchema, updateEmployeeSchema } from '../schemas/employee.schema';

const router = Router();

router.use(authMiddleware);

// Admin/HR/Manager can view all employees
router.get('/', restrictTo('ADMIN', 'HR', 'MANAGER'), getAllEmployees);

// Admin/HR can create employees
router.post('/', restrictTo('ADMIN', 'HR'), validate(createEmployeeSchema), createEmployee);

// Details can be accessed by authenticated users (self or higher)
router.get('/:id', getEmployee);

// Admin/HR can update employees
router.patch('/:id', restrictTo('ADMIN', 'HR'), validate(updateEmployeeSchema), updateEmployee);

// Admin only can delete employees
router.delete('/:id', restrictTo('ADMIN'), deleteEmployee);

export default router;

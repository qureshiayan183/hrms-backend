import { Router } from 'express';
import {
  createDepartment,
  getAllDepartments,
  getDepartment,
  updateDepartment,
  deleteDepartment,
} from '../controllers/department.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { restrictTo } from '../middleware/role.middleware';

const router = Router();

router.use(authMiddleware);

// All authenticated users can view departments
router.get('/', getAllDepartments);
router.get('/:id', getDepartment);

// Restrict modification to Admin/HR
router.post('/', restrictTo('ADMIN', 'HR'), createDepartment);
router.patch('/:id', restrictTo('ADMIN', 'HR'), updateDepartment);

// Restrict deletion to Admin only
router.delete('/:id', restrictTo('ADMIN'), deleteDepartment);

export default router;

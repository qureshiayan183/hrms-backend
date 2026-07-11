import { Router } from 'express';
import {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  reviewLeave,
} from '../controllers/leave.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { restrictTo } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { applyLeaveSchema, reviewLeaveSchema } from '../schemas/leave.schema';

const router = Router();

router.use(authMiddleware);

// Employee routes
router.post('/apply', validate(applyLeaveSchema), applyLeave);
router.get('/me', getMyLeaves);

// Administrative / manager routes
router.get('/', restrictTo('ADMIN', 'HR', 'MANAGER'), getAllLeaves);
router.patch('/:id/review', restrictTo('ADMIN', 'HR', 'MANAGER'), validate(reviewLeaveSchema), reviewLeave);

export default router;

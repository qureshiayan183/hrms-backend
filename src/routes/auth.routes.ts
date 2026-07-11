import { Router } from 'express';
import { register, login, getMe } from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { restrictTo } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { loginSchema, createUserSchema } from '../schemas/auth.schema';

const router = Router();

// Public routes
router.post('/login', validate(loginSchema), login);

// Protected routes (User must be logged in)
router.use(authMiddleware);

router.get('/me', getMe);

// Admin/HR only route for user registration
router.post('/register', restrictTo('ADMIN', 'HR'), validate(createUserSchema), register);

export default router;

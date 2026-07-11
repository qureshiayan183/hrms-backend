import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/appError';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

const signToken = (id: string) => {
  const secret = process.env.JWT_SECRET || 'super-secret-key-change-in-production-12345';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id }, secret, { expiresIn });
};

export const register = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { email, password, role, employeeId } = req.body;

  // 1. Check if employee exists
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
  });

  if (!employee) {
    return next(new AppError('No employee found with this ID. Cannot create user.', 404));
  }

  // 2. Check if employee already has a user account
  const existingUserByEmployee = await prisma.user.findUnique({
    where: { employeeId },
  });

  if (existingUserByEmployee) {
    return next(new AppError('This employee already has a registered user account.', 400));
  }

  // 3. Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // 4. Create User
  const newUser = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      role: role || 'EMPLOYEE',
      employeeId,
    },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
      employee: {
        select: {
          firstName: true,
          lastName: true,
          designation: true,
        },
      },
    },
  });

  res.status(201).json({
    status: 'success',
    data: {
      user: newUser,
    },
  });
});

export const login = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { email, password } = req.body;

  // 1. Check if email and password exist
  if (!email || !password) {
    return next(new AppError('Please provide email and password.', 400));
  }

  // 2. Find user & select password
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return next(new AppError('Incorrect email or password.', 401));
  }

  // 3. Send JWT token
  const token = signToken(user.id);

  res.status(200).json({
    status: 'success',
    token,
    data: {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId,
      },
    },
  });
});

export const getMe = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new AppError('User not authenticated.', 401));
  }

  const userProfile = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
      employee: {
        include: {
          department: true,
          manager: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      },
    },
  });

  res.status(200).json({
    status: 'success',
    data: {
      profile: userProfile,
    },
  });
});

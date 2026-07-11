import { Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/appError';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const createEmployee = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const {
    firstName,
    lastName,
    email,
    phone,
    dateOfBirth,
    gender,
    joinDate,
    designation,
    baseSalary,
    departmentId,
    managerId,
  } = req.body;

  // Verify department exists
  const department = await prisma.department.findUnique({
    where: { id: departmentId },
  });

  if (!department) {
    return next(new AppError('No department found with the given ID.', 404));
  }

  // Verify manager exists if provided
  if (managerId) {
    const manager = await prisma.employee.findUnique({
      where: { id: managerId },
    });
    if (!manager) {
      return next(new AppError('No manager found with the given ID.', 404));
    }
  }

  const employee = await prisma.employee.create({
    data: {
      firstName,
      lastName,
      email,
      phone,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      gender,
      joinDate: joinDate ? new Date(joinDate) : new Date(),
      designation,
      baseSalary,
      departmentId,
      managerId: managerId || null,
    },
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
  });

  res.status(201).json({
    status: 'success',
    data: {
      employee,
    },
  });
});

export const getAllEmployees = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const { departmentId, managerId, status, search } = req.query;

  // Build filter conditions
  const where: any = {};

  if (departmentId) where.departmentId = departmentId as string;
  if (managerId) where.managerId = managerId as string;
  if (status) where.status = status as any;
  if (search) {
    where.OR = [
      { firstName: { contains: search as string, mode: 'insensitive' } },
      { lastName: { contains: search as string, mode: 'insensitive' } },
      { email: { contains: search as string, mode: 'insensitive' } },
      { designation: { contains: search as string, mode: 'insensitive' } },
    ];
  }

  // Fetch count and data
  const [total, employees] = await prisma.$transaction([
    prisma.employee.count({ where }),
    prisma.employee.findMany({
      where,
      skip,
      take: limit,
      include: {
        department: { select: { id: true, name: true } },
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  res.status(200).json({
    status: 'success',
    results: employees.length,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: {
      employees,
    },
  });
});

export const getEmployee = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;

  // Regular employees can only view their own profile or direct peers (or restrict to self only)
  if (req.user?.role === 'EMPLOYEE' && req.user.employeeId !== id) {
    return next(new AppError('You do not have permission to view this profile.', 403));
  }

  const employee = await prisma.employee.findUnique({
    where: { id },
    include: {
      department: true,
      manager: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          designation: true,
        },
      },
      subordinates: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          designation: true,
        },
      },
      user: {
        select: {
          id: true,
          email: true,
          role: true,
        },
      },
    },
  });

  if (!employee) {
    return next(new AppError('Employee not found.', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      employee,
    },
  });
});

export const updateEmployee = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const updateData = { ...req.body };

  // Regular employees cannot edit employee status, salary, department or manager details
  if (req.user?.role === 'EMPLOYEE') {
    return next(new AppError('You do not have permission to update employee profiles.', 403));
  }

  if (updateData.dateOfBirth) updateData.dateOfBirth = new Date(updateData.dateOfBirth);
  if (updateData.joinDate) updateData.joinDate = new Date(updateData.joinDate);

  const updatedEmployee = await prisma.employee.update({
    where: { id },
    data: updateData,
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
  });

  res.status(200).json({
    status: 'success',
    data: {
      employee: updatedEmployee,
    },
  });
});

export const deleteEmployee = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;

  // Check if target is same as logged in user
  if (req.user?.employeeId === id) {
    return next(new AppError('You cannot delete your own employee record.', 400));
  }

  await prisma.employee.delete({
    where: { id },
  });

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

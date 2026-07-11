import { Request, Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/appError';

export const createDepartment = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { name, description } = req.body;

  if (!name) {
    return next(new AppError('Department name is required.', 400));
  }

  const department = await prisma.department.create({
    data: {
      name,
      description,
    },
  });

  res.status(201).json({
    status: 'success',
    data: {
      department,
    },
  });
});

export const getAllDepartments = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const departments = await prisma.department.findMany({
    include: {
      _count: {
        select: { employees: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  res.status(200).json({
    status: 'success',
    results: departments.length,
    data: {
      departments,
    },
  });
});

export const getDepartment = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const department = await prisma.department.findUnique({
    where: { id },
    include: {
      employees: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          designation: true,
          status: true,
        },
      },
    },
  });

  if (!department) {
    return next(new AppError('Department not found.', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      department,
    },
  });
});

export const updateDepartment = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { name, description } = req.body;

  const department = await prisma.department.update({
    where: { id },
    data: {
      name,
      description,
    },
  });

  res.status(200).json({
    status: 'success',
    data: {
      department,
    },
  });
});

export const deleteDepartment = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  // Check if department contains employees
  const employeeCount = await prisma.employee.count({
    where: { departmentId: id },
  });

  if (employeeCount > 0) {
    return next(new AppError('Cannot delete a department that contains active employee records. Reassign them first.', 400));
  }

  await prisma.department.delete({
    where: { id },
  });

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

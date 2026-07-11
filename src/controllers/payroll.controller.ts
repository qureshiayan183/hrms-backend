import { Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/appError';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const generatePayroll = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { employeeId, month, year, allowances = 0, deductions = 0 } = req.body;

  // Check if employee exists
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
  });

  if (!employee) {
    return next(new AppError('Employee not found.', 404));
  }

  // Check if payroll already generated for this month & year
  const existingPayroll = await prisma.payroll.findUnique({
    where: {
      employeeId_month_year: {
        employeeId,
        month,
        year,
      },
    },
  });

  if (existingPayroll) {
    return next(new AppError('Payroll already generated for this employee for the specified month and year.', 400));
  }

  // Calculate Net Salary
  const base = Number(employee.baseSalary);
  const netSalary = base + allowances - deductions;

  const payroll = await prisma.payroll.create({
    data: {
      employeeId,
      month,
      year,
      baseSalary: employee.baseSalary,
      allowances,
      deductions,
      netSalary,
      status: 'PENDING',
    },
  });

  res.status(201).json({
    status: 'success',
    data: {
      payroll,
    },
  });
});

export const updatePayroll = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { status, paymentDate } = req.body;

  const payroll = await prisma.payroll.findUnique({
    where: { id },
  });

  if (!payroll) {
    return next(new AppError('Payroll record not found.', 404));
  }

  const updatedPayroll = await prisma.payroll.update({
    where: { id },
    data: {
      status,
      paymentDate: paymentDate ? new Date(paymentDate) : status === 'PAID' ? new Date() : null,
    },
  });

  res.status(200).json({
    status: 'success',
    data: {
      payroll: updatedPayroll,
    },
  });
});

export const getMyPayrolls = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const employeeId = req.user?.employeeId;

  if (!employeeId) {
    return next(new AppError('No employee associated with this user account.', 400));
  }

  const payrolls = await prisma.payroll.findMany({
    where: { employeeId },
    orderBy: [{ year: 'desc' }, { month: 'desc' }],
  });

  res.status(200).json({
    status: 'success',
    results: payrolls.length,
    data: {
      payrolls,
    },
  });
});

export const getAllPayrolls = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { month, year, status } = req.query;

  const where: any = {};
  if (month) where.month = parseInt(month as string);
  if (year) where.year = parseInt(year as string);
  if (status) where.status = status as any;

  const payrolls = await prisma.payroll.findMany({
    where,
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          designation: true,
          department: { select: { name: true } },
        },
      },
    },
    orderBy: [{ year: 'desc' }, { month: 'desc' }],
  });

  res.status(200).json({
    status: 'success',
    results: payrolls.length,
    data: {
      payrolls,
    },
  });
});

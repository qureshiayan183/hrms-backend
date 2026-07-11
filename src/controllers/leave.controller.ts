import { Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/appError';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const applyLeave = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const employeeId = req.user?.employeeId;
  const { leaveType, startDate, endDate, reason } = req.body;

  if (!employeeId) {
    return next(new AppError('No employee associated with this user account.', 400));
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (start > end) {
    return next(new AppError('Start date cannot be after end date.', 400));
  }

  const leave = await prisma.leave.create({
    data: {
      employeeId,
      leaveType,
      startDate: start,
      endDate: end,
      reason,
    },
  });

  res.status(201).json({
    status: 'success',
    data: {
      leave,
    },
  });
});

export const getMyLeaves = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const employeeId = req.user?.employeeId;

  if (!employeeId) {
    return next(new AppError('No employee associated with this user account.', 400));
  }

  const leaves = await prisma.leave.findMany({
    where: { employeeId },
    orderBy: { createdAt: 'desc' },
  });

  res.status(200).json({
    status: 'success',
    results: leaves.length,
    data: {
      leaves,
    },
  });
});

export const getAllLeaves = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { status } = req.query;

  const where: any = {};
  if (status) where.status = status as any;

  // Manager: can see their own leaves + leaves of subordinates
  if (req.user?.role === 'MANAGER') {
    where.OR = [
      { employeeId: req.user.employeeId },
      { employee: { managerId: req.user.employeeId } },
    ];
  }

  const leaves = await prisma.leave.findMany({
    where,
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          designation: true,
        },
      },
      approvedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.status(200).json({
    status: 'success',
    results: leaves.length,
    data: {
      leaves,
    },
  });
});

export const reviewLeave = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { status, comments } = req.body;
  const approverId = req.user?.employeeId;

  if (!approverId) {
    return next(new AppError('Approver user must be associated with an employee profile.', 400));
  }

  // Find the leave request
  const leave = await prisma.leave.findUnique({
    where: { id },
    include: { employee: true },
  });

  if (!leave) {
    return next(new AppError('Leave request not found.', 404));
  }

  if (leave.status !== 'PENDING') {
    return next(new AppError('Leave request has already been processed.', 400));
  }

  // Manager validation: managers can only approve/reject their subordinates' leaves
  if (req.user?.role === 'MANAGER' && leave.employee.managerId !== approverId) {
    return next(new AppError('You do not have permission to approve/reject leaves for this employee.', 403));
  }

  // Update leave
  const updatedLeave = await prisma.leave.update({
    where: { id },
    data: {
      status,
      comments,
      approvedById: approverId,
    },
  });

  // If approved, update employee status to ON_LEAVE if today is within leave range
  if (status === 'APPROVED') {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(leave.startDate);
    const end = new Date(leave.endDate);

    if (today >= start && today <= end) {
      await prisma.employee.update({
        where: { id: leave.employeeId },
        data: { status: 'ON_LEAVE' },
      });
    }
  }

  res.status(200).json({
    status: 'success',
    data: {
      leave: updatedLeave,
    },
  });
});

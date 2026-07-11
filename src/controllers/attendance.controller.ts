import { Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/appError';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const clockIn = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const employeeId = req.user?.employeeId;

  if (!employeeId) {
    return next(new AppError('No employee associated with this user account.', 400));
  }

  const now = new Date();
  const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Check if already clocked in today
  const existingAttendance = await prisma.attendance.findUnique({
    where: {
      employeeId_date: {
        employeeId,
        date: todayDate,
      },
    },
  });

  if (existingAttendance) {
    return next(new AppError('You have already clocked in for today.', 400));
  }

  // Determine status (Late if clock-in is after 09:30 AM)
  let status: 'PRESENT' | 'LATE' = 'PRESENT';
  const cutoffHour = 9;
  const cutoffMinute = 30;
  
  if (now.getHours() > cutoffHour || (now.getHours() === cutoffHour && now.getMinutes() > cutoffMinute)) {
    status = 'LATE';
  }

  const attendance = await prisma.attendance.create({
    data: {
      employeeId,
      date: todayDate,
      clockIn: now,
      status,
    },
  });

  res.status(201).json({
    status: 'success',
    data: {
      attendance,
    },
  });
});

export const clockOut = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const employeeId = req.user?.employeeId;

  if (!employeeId) {
    return next(new AppError('No employee associated with this user account.', 400));
  }

  const now = new Date();
  const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Find clock-in record for today
  const attendance = await prisma.attendance.findUnique({
    where: {
      employeeId_date: {
        employeeId,
        date: todayDate,
      },
    },
  });

  if (!attendance) {
    return next(new AppError('You have not clocked in today yet.', 400));
  }

  if (attendance.clockOut) {
    return next(new AppError('You have already clocked out for today.', 400));
  }

  const updatedAttendance = await prisma.attendance.update({
    where: { id: attendance.id },
    data: {
      clockOut: now,
    },
  });

  res.status(200).json({
    status: 'success',
    data: {
      attendance: updatedAttendance,
    },
  });
});

export const logAttendanceManually = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { employeeId, date, clockIn, clockOut, status } = req.body;

  const targetDate = new Date(date);

  const existingAttendance = await prisma.attendance.findUnique({
    where: {
      employeeId_date: {
        employeeId,
        date: targetDate,
      },
    },
  });

  if (existingAttendance) {
    return next(new AppError('Attendance record already exists for this employee on this date.', 400));
  }

  const attendance = await prisma.attendance.create({
    data: {
      employeeId,
      date: targetDate,
      clockIn: new Date(clockIn),
      clockOut: clockOut ? new Date(clockOut) : null,
      status: status || 'PRESENT',
    },
  });

  res.status(201).json({
    status: 'success',
    data: {
      attendance,
    },
  });
});

export const getMyAttendance = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const employeeId = req.user?.employeeId;

  if (!employeeId) {
    return next(new AppError('No employee associated with this user account.', 400));
  }

  const { startDate, endDate } = req.query;

  const where: any = { employeeId };

  if (startDate && endDate) {
    where.date = {
      gte: new Date(startDate as string),
      lte: new Date(endDate as string),
    };
  }

  const attendanceLogs = await prisma.attendance.findMany({
    where,
    orderBy: { date: 'desc' },
  });

  res.status(200).json({
    status: 'success',
    results: attendanceLogs.length,
    data: {
      logs: attendanceLogs,
    },
  });
});

export const getEmployeeAttendance = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { employeeId } = req.params;
  const { startDate, endDate } = req.query;

  // Managers can only see their own subordinates' logs
  if (req.user?.role === 'MANAGER') {
    const isSubordinate = await prisma.employee.findFirst({
      where: {
        id: employeeId,
        managerId: req.user.employeeId,
      },
    });

    if (!isSubordinate && req.user.employeeId !== employeeId) {
      return next(new AppError('You do not have permission to view this employee\'s attendance logs.', 403));
    }
  }

  const where: any = { employeeId };

  if (startDate && endDate) {
    where.date = {
      gte: new Date(startDate as string),
      lte: new Date(endDate as string),
    };
  }

  const logs = await prisma.attendance.findMany({
    where,
    orderBy: { date: 'desc' },
  });

  res.status(200).json({
    status: 'success',
    results: logs.length,
    data: {
      logs,
    },
  });
});

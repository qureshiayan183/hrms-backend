import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';

export const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Handle Prisma database errors
  if (err.code === 'P2002') {
    // Unique constraint violation
    const fields = err.meta?.target ? (err.meta.target as string[]).join(', ') : 'fields';
    err = new AppError(`Duplicate value for field(s): ${fields}. Please use another value.`, 400);
  }

  if (err.code === 'P2025') {
    // Record not found
    err = new AppError(err.meta?.cause || 'Record not found.', 404);
  }

  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      status: err.status,
      error: err,
      message: err.message,
      stack: err.stack,
    });
  } else {
    // Production response
    if (err.isOperational) {
      res.status(err.statusCode).json({
        status: err.status,
        message: err.message,
      });
    } else {
      // Programming/Unknown errors: don't leak details
      console.error('ERROR 💥', err);
      res.status(500).json({
        status: 'error',
        message: 'Something went wrong on the server.',
      });
    }
  }
};

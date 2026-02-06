import type { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { errorResponse } from '@/utils/response';

/**
 * Custom API Error class
 */
export class ApiError extends Error {
  statusCode: number;
  errors?: { field?: string; message: string }[];

  constructor(
    message: string,
    statusCode: number = 400,
    errors?: { field?: string; message: string }[]
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error handler middleware
 */
export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error('Error:', err);

  // Handle custom API errors
  if (err instanceof ApiError) {
    errorResponse(res, err.message, err.statusCode, err.errors);
    return;
  }

  // Handle Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // Unique constraint violation
    if (err.code === 'P2002') {
      const field = (err.meta?.target as string[])?.[0] || 'field';
      errorResponse(res, `${field} already exists`, 409, [
        { field, message: `${field} already exists` },
      ]);
      return;
    }

    // Record not found
    if (err.code === 'P2025') {
      errorResponse(res, 'Record not found', 404);
      return;
    }

    // Foreign key constraint
    if (err.code === 'P2003') {
      errorResponse(res, 'Related record not found', 400);
      return;
    }

    // Other Prisma errors
    errorResponse(res, 'Database error', 500);
    return;
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    errorResponse(res, 'Invalid data provided', 400);
    return;
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    errorResponse(res, err.message, 400);
    return;
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    errorResponse(res, 'Invalid token', 401);
    return;
  }

  if (err.name === 'TokenExpiredError') {
    errorResponse(res, 'Token expired', 401);
    return;
  }

  // Handle syntax errors (malformed JSON)
  if (err instanceof SyntaxError && 'body' in err) {
    errorResponse(res, 'Invalid JSON format', 400);
    return;
  }

  // Default server error
  errorResponse(
    res,
    process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error',
    500
  );
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  errorResponse(res, `Route ${req.originalUrl} not found`, 404);
};

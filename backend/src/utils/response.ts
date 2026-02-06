import type { Response } from 'express';
import type { ApiResponse, PaginationMeta, ApiError } from '@/types';

/**
 * Send success response
 */
export const successResponse = <T>(
  res: Response,
  message: string,
  data?: T,
  meta?: PaginationMeta,
  statusCode: number = 200
): void => {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
  };

  if (meta) {
    response.meta = meta;
  }

  res.status(statusCode).json(response);
};

/**
 * Send error response
 */
export const errorResponse = (
  res: Response,
  message: string,
  statusCode: number = 400,
  errors?: ApiError[]
): void => {
  const response: ApiResponse = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  res.status(statusCode).json(response);
};

/**
 * Send created response (201)
 */
export const createdResponse = <T>(
  res: Response,
  message: string,
  data?: T
): void => {
  successResponse(res, message, data, undefined, 201);
};

/**
 * Send no content response (204)
 */
export const noContentResponse = (res: Response): void => {
  res.status(204).send();
};

/**
 * Send bad request response (400)
 */
export const badRequestResponse = (
  res: Response,
  message: string = 'Bad Request',
  errors?: ApiError[]
): void => {
  errorResponse(res, message, 400, errors);
};

/**
 * Send unauthorized response (401)
 */
export const unauthorizedResponse = (
  res: Response,
  message: string = 'Unauthorized'
): void => {
  errorResponse(res, message, 401);
};

/**
 * Send forbidden response (403)
 */
export const forbiddenResponse = (
  res: Response,
  message: string = 'Forbidden'
): void => {
  errorResponse(res, message, 403);
};

/**
 * Send not found response (404)
 */
export const notFoundResponse = (
  res: Response,
  message: string = 'Not Found'
): void => {
  errorResponse(res, message, 404);
};

/**
 * Send internal server error response (500)
 */
export const serverErrorResponse = (
  res: Response,
  message: string = 'Internal Server Error'
): void => {
  errorResponse(res, message, 500);
};

/**
 * Build pagination metadata
 */
export const buildPaginationMeta = (
  page: number,
  limit: number,
  total: number
): PaginationMeta => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

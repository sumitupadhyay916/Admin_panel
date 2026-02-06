import type { Request, Response, NextFunction } from 'express';
import * as authService from '@/services/auth.service';
import { successResponse, errorResponse } from '@/utils/response';
import { ApiError } from '@/middleware/errorHandler';

/**
 * Login user
 */
export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    successResponse(res, 'Login successful', result);
  } catch (error) {
    next(error);
  }
};

/**
 * Register user
 */
export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await authService.register(req.body);
    successResponse(res, 'Registration successful', result, undefined, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 */
export const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError('Authentication required', 401);
    }
    const profile = await authService.getProfile(req.user.userId);
    successResponse(res, 'Profile retrieved successfully', profile);
  } catch (error) {
    next(error);
  }
};

/**
 * Change password
 */
export const changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError('Authentication required', 401);
    }
    const { currentPassword, newPassword } = req.body;
    const result = await authService.changePassword(req.user.userId, currentPassword, newPassword);
    successResponse(res, result.message);
  } catch (error) {
    next(error);
  }
};

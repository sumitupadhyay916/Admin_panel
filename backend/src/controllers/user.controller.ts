import type { Request, Response, NextFunction } from 'express';
import * as userService from '@/services/user.service';
import { successResponse, createdResponse } from '@/utils/response';
import { ApiError } from '@/middleware/errorHandler';

/**
 * Get all users
 */
export const getUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, search, status, role, sortBy, sortOrder } = req.query;
    const result = await userService.getUsers({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      search: search as string,
      status: status as string,
      role: role as string,
      sortBy: sortBy as string,
      sortOrder: sortOrder as 'asc' | 'desc',
    });
    successResponse(res, 'Users retrieved successfully', result.users, result.meta);
  } catch (error) {
    next(error);
  }
};

/**
 * Get user by ID
 */
export const getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await userService.getUserById(id);
    successResponse(res, 'User retrieved successfully', user);
  } catch (error) {
    next(error);
  }
};

/**
 * Create new user
 */
export const createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError('Authentication required', 401);
    }
    const user = await userService.createUser(req.body, req.user.userId);
    createdResponse(res, 'User created successfully', user);
  } catch (error) {
    next(error);
  }
};

/**
 * Update user
 */
export const updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await userService.updateUser(id, req.body);
    successResponse(res, 'User updated successfully', user);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete user
 */
export const deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await userService.deleteUser(id);
    successResponse(res, result.message);
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle user status
 */
export const toggleUserStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await userService.toggleUserStatus(id);
    successResponse(res, `User ${user.status === 'active' ? 'activated' : 'suspended'} successfully`, user);
  } catch (error) {
    next(error);
  }
};

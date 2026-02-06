import type { Request, Response, NextFunction } from 'express';
import * as sellerService from '@/services/seller.service';
import { successResponse, createdResponse } from '@/utils/response';
import { ApiError } from '@/middleware/errorHandler';

/**
 * Get all sellers
 */
export const getSellers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, search, status, sortBy, sortOrder } = req.query;
    const result = await sellerService.getSellers({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      search: search as string,
      status: status as string,
      sortBy: sortBy as string,
      sortOrder: sortOrder as 'asc' | 'desc',
    });
    successResponse(res, 'Sellers retrieved successfully', result.sellers, result.meta);
  } catch (error) {
    next(error);
  }
};

/**
 * Get seller by ID
 */
export const getSellerById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const seller = await sellerService.getSellerById(id);
    successResponse(res, 'Seller retrieved successfully', seller);
  } catch (error) {
    next(error);
  }
};

/**
 * Get current seller profile
 */
export const getMySellerProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || !req.user.seller) {
      throw new ApiError('Seller authentication required', 403);
    }
    const seller = await sellerService.getSellerByUserId(req.user.userId);
    successResponse(res, 'Seller profile retrieved successfully', seller);
  } catch (error) {
    next(error);
  }
};

/**
 * Create new seller
 */
export const createSeller = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError('Authentication required', 401);
    }
    const seller = await sellerService.createSeller(req.body, req.user.userId);
    createdResponse(res, 'Seller created successfully', seller);
  } catch (error) {
    next(error);
  }
};

/**
 * Update seller
 */
export const updateSeller = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const seller = await sellerService.updateSeller(id, req.body);
    successResponse(res, 'Seller updated successfully', seller);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete seller
 */
export const deleteSeller = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await sellerService.deleteSeller(id);
    successResponse(res, result.message);
  } catch (error) {
    next(error);
  }
};

/**
 * Get seller statistics
 */
export const getSellerStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const stats = await sellerService.getSellerStats(id);
    successResponse(res, 'Seller statistics retrieved successfully', stats);
  } catch (error) {
    next(error);
  }
};

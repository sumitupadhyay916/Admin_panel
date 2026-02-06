import type { Request, Response, NextFunction } from 'express';
import * as payoutService from '@/services/payout.service';
import { successResponse, createdResponse } from '@/utils/response';
import { ApiError } from '@/middleware/errorHandler';

/**
 * Get all payouts
 */
export const getPayouts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, status } = req.query;
    
    // If seller, only get their payouts
    const sellerId = req.user?.role === 'seller' ? req.user.seller?.id : undefined;
    
    const result = await payoutService.getPayouts({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      status: status as string,
      sellerId,
    });
    successResponse(res, 'Payouts retrieved successfully', result.payouts, result.meta);
  } catch (error) {
    next(error);
  }
};

/**
 * Get payout by ID
 */
export const getPayoutById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const payout = await payoutService.getPayoutById(id);
    successResponse(res, 'Payout retrieved successfully', payout);
  } catch (error) {
    next(error);
  }
};

/**
 * Create new payout request
 */
export const createPayout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const payout = await payoutService.createPayout(req.body);
    createdResponse(res, 'Payout request created successfully', payout);
  } catch (error) {
    next(error);
  }
};

/**
 * Process payout (approve or reject)
 */
export const processPayout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError('Authentication required', 401);
    }
    const { id } = req.params;
    const payout = await payoutService.processPayout(id, req.body, req.user.userId);
    successResponse(res, `Payout ${payout.status} successfully`, payout);
  } catch (error) {
    next(error);
  }
};

/**
 * Get payout statistics
 */
export const getPayoutStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await payoutService.getPayoutStats();
    successResponse(res, 'Payout statistics retrieved successfully', stats);
  } catch (error) {
    next(error);
  }
};

/**
 * Request payout (for sellers)
 */
export const requestPayout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || !req.user.seller) {
      throw new ApiError('Seller authentication required', 403);
    }
    const { amount, paymentMethod, accountDetails } = req.body;
    const payout = await payoutService.requestPayout(
      req.user.seller.id,
      amount,
      paymentMethod,
      accountDetails
    );
    createdResponse(res, 'Payout request submitted successfully', payout);
  } catch (error) {
    next(error);
  }
};

/**
 * Get seller payouts
 */
export const getSellerPayouts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || !req.user.seller) {
      throw new ApiError('Seller authentication required', 403);
    }
    const { page, limit, status } = req.query;
    const result = await payoutService.getSellerPayouts(req.user.seller.id, {
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      status: status as string,
    });
    successResponse(res, 'Seller payouts retrieved successfully', result.payouts, result.meta);
  } catch (error) {
    next(error);
  }
};

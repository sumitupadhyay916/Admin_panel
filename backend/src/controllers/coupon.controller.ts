import type { Request, Response, NextFunction } from 'express';
import * as couponService from '@/services/coupon.service';
import { successResponse, createdResponse } from '@/utils/response';
import { ApiError } from '@/middleware/errorHandler';

/**
 * Get all coupons
 */
export const getCoupons = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, isActive } = req.query;
    const result = await couponService.getCoupons({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
    });
    successResponse(res, 'Coupons retrieved successfully', result.coupons, result.meta);
  } catch (error) {
    next(error);
  }
};

/**
 * Get coupon by ID
 */
export const getCouponById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const coupon = await couponService.getCouponById(id);
    successResponse(res, 'Coupon retrieved successfully', coupon);
  } catch (error) {
    next(error);
  }
};

/**
 * Get coupon by code
 */
export const getCouponByCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { code } = req.params;
    const coupon = await couponService.getCouponByCode(code);
    successResponse(res, 'Coupon retrieved successfully', coupon);
  } catch (error) {
    next(error);
  }
};

/**
 * Create new coupon
 */
export const createCoupon = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError('Authentication required', 401);
    }
    const coupon = await couponService.createCoupon(req.body, req.user.userId);
    createdResponse(res, 'Coupon created successfully', coupon);
  } catch (error) {
    next(error);
  }
};

/**
 * Update coupon
 */
export const updateCoupon = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const coupon = await couponService.updateCoupon(id, req.body);
    successResponse(res, 'Coupon updated successfully', coupon);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete coupon
 */
export const deleteCoupon = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await couponService.deleteCoupon(id);
    successResponse(res, result.message);
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle coupon status
 */
export const toggleCouponStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const coupon = await couponService.toggleCouponStatus(id);
    successResponse(res, `Coupon ${coupon.isActive ? 'activated' : 'deactivated'} successfully`, coupon);
  } catch (error) {
    next(error);
  }
};

/**
 * Validate coupon
 */
export const validateCoupon = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { code } = req.params;
    const { orderAmount, sellerId, productIds } = req.body;
    const result = await couponService.validateCoupon(
      code,
      orderAmount,
      sellerId,
      productIds
    );
    successResponse(res, 'Coupon validated successfully', result);
  } catch (error) {
    next(error);
  }
};

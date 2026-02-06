import prisma from '@/config/database';
import { ApiError } from '@/middleware/errorHandler';
import type { CreateCouponRequest, PaginationParams } from '@/types';
import { buildPaginationMeta } from '@/utils/response';

/**
 * Get all coupons with pagination
 */
export const getCoupons = async (params: PaginationParams & { isActive?: boolean }) => {
  const { page = 1, limit = 10, isActive, sortBy = 'createdAt', sortOrder = 'desc' } = params;

  const skip = (page - 1) * limit;

  const where: any = {};

  if (isActive !== undefined) {
    where.isActive = isActive;
  }

  const total = await prisma.coupon.count({ where });

  const coupons = await prisma.coupon.findMany({
    where,
    skip,
    take: limit,
    orderBy: {
      [sortBy]: sortOrder,
    },
  });

  return {
    coupons,
    meta: buildPaginationMeta(page, limit, total),
  };
};

/**
 * Get coupon by ID
 */
export const getCouponById = async (id: string) => {
  const coupon = await prisma.coupon.findUnique({
    where: { id },
  });

  if (!coupon) {
    throw new ApiError('Coupon not found', 404);
  }

  return coupon;
};

/**
 * Get coupon by code
 */
export const getCouponByCode = async (code: string) => {
  const coupon = await prisma.coupon.findUnique({
    where: { code },
  });

  if (!coupon) {
    throw new ApiError('Coupon not found', 404);
  }

  return coupon;
};

/**
 * Create a new coupon
 */
export const createCoupon = async (data: CreateCouponRequest, createdBy: string) => {
  // Check if code already exists
  const existingCoupon = await prisma.coupon.findUnique({
    where: { code: data.code },
  });

  if (existingCoupon) {
    throw new ApiError('Coupon code already exists', 409);
  }

  const coupon = await prisma.coupon.create({
    data: {
      code: data.code,
      description: data.description,
      discountType: data.discountType as any,
      discountValue: data.discountValue,
      minOrderAmount: data.minOrderAmount,
      maxDiscountAmount: data.maxDiscountAmount,
      usageLimit: data.usageLimit,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      applicableTo: data.applicableTo || 'all',
      sellerIds: data.sellerIds || [],
      productIds: data.productIds || [],
      isActive: true,
      createdBy,
    },
  });

  return coupon;
};

/**
 * Update coupon
 */
export const updateCoupon = async (id: string, data: Partial<CreateCouponRequest>) => {
  const coupon = await prisma.coupon.findUnique({
    where: { id },
  });

  if (!coupon) {
    throw new ApiError('Coupon not found', 404);
  }

  const updatedCoupon = await prisma.coupon.update({
    where: { id },
    data: {
      code: data.code,
      description: data.description,
      discountType: data.discountType as any,
      discountValue: data.discountValue,
      minOrderAmount: data.minOrderAmount,
      maxDiscountAmount: data.maxDiscountAmount,
      usageLimit: data.usageLimit,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
      applicableTo: data.applicableTo,
      sellerIds: data.sellerIds,
      productIds: data.productIds,
      isActive: data.isActive,
    },
  });

  return updatedCoupon;
};

/**
 * Delete coupon
 */
export const deleteCoupon = async (id: string) => {
  const coupon = await prisma.coupon.findUnique({
    where: { id },
  });

  if (!coupon) {
    throw new ApiError('Coupon not found', 404);
  }

  await prisma.coupon.delete({
    where: { id },
  });

  return { message: 'Coupon deleted successfully' };
};

/**
 * Toggle coupon active status
 */
export const toggleCouponStatus = async (id: string) => {
  const coupon = await prisma.coupon.findUnique({
    where: { id },
  });

  if (!coupon) {
    throw new ApiError('Coupon not found', 404);
  }

  const updatedCoupon = await prisma.coupon.update({
    where: { id },
    data: { isActive: !coupon.isActive },
  });

  return updatedCoupon;
};

/**
 * Validate coupon for order
 */
export const validateCoupon = async (code: string, orderAmount: number, sellerId?: string, productIds?: string[]) => {
  const coupon = await prisma.coupon.findUnique({
    where: { code },
  });

  if (!coupon) {
    throw new ApiError('Invalid coupon code', 400);
  }

  if (!coupon.isActive) {
    throw new ApiError('Coupon is not active', 400);
  }

  const now = new Date();
  if (now < coupon.startDate) {
    throw new ApiError('Coupon is not yet valid', 400);
  }

  if (now > coupon.endDate) {
    throw new ApiError('Coupon has expired', 400);
  }

  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    throw new ApiError('Coupon usage limit exceeded', 400);
  }

  if (coupon.minOrderAmount && orderAmount < coupon.minOrderAmount) {
    throw new ApiError(`Minimum order amount for this coupon is ${coupon.minOrderAmount}`, 400);
  }

  // Check if coupon is applicable to seller
  if (coupon.applicableTo === 'specific_sellers' && sellerId) {
    if (!coupon.sellerIds.includes(sellerId)) {
      throw new ApiError('Coupon is not applicable for this seller', 400);
    }
  }

  // Check if coupon is applicable to products
  if (coupon.applicableTo === 'specific_products' && productIds) {
    const hasValidProduct = productIds.some((id) => coupon.productIds.includes(id));
    if (!hasValidProduct) {
      throw new ApiError('Coupon is not applicable for these products', 400);
    }
  }

  // Calculate discount
  let discountAmount = 0;
  if (coupon.discountType === 'percentage') {
    discountAmount = orderAmount * (coupon.discountValue / 100);
    if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
      discountAmount = coupon.maxDiscountAmount;
    }
  } else {
    discountAmount = coupon.discountValue;
  }

  return {
    coupon,
    discountAmount,
  };
};

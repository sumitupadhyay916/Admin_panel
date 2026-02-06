import { Router } from 'express';
import * as couponController from '@/controllers/coupon.controller';
import * as validation from '@/middleware/validation';
import { authenticate, authorize } from '@/middleware/auth';

const router = Router();

// Public routes
/**
 * @route   GET /api/coupons/code/:code
 * @desc    Get coupon by code
 * @access  Public
 */
router.get('/code/:code', couponController.getCouponByCode);

// Protected routes
router.use(authenticate);

/**
 * @route   GET /api/coupons
 * @desc    Get all coupons
 * @access  Super Admin, Admin
 */
router.get(
  '/',
  authorize('super_admin', 'admin'),
  validation.paginationValidation,
  couponController.getCoupons
);

/**
 * @route   GET /api/coupons/:id
 * @desc    Get coupon by ID
 * @access  Super Admin, Admin
 */
router.get(
  '/:id',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  couponController.getCouponById
);

/**
 * @route   POST /api/coupons
 * @desc    Create new coupon
 * @access  Super Admin, Admin
 */
router.post(
  '/',
  authorize('super_admin', 'admin'),
  validation.createCouponValidation,
  couponController.createCoupon
);

/**
 * @route   PUT /api/coupons/:id
 * @desc    Update coupon
 * @access  Super Admin, Admin
 */
router.put(
  '/:id',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  couponController.updateCoupon
);

/**
 * @route   DELETE /api/coupons/:id
 * @desc    Delete coupon
 * @access  Super Admin, Admin
 */
router.delete(
  '/:id',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  couponController.deleteCoupon
);

/**
 * @route   POST /api/coupons/:id/toggle-status
 * @desc    Toggle coupon status
 * @access  Super Admin, Admin
 */
router.post(
  '/:id/toggle-status',
  authorize('super_admin', 'admin'),
  validation.uuidParamValidation('id'),
  couponController.toggleCouponStatus
);

/**
 * @route   POST /api/coupons/:code/validate
 * @desc    Validate coupon
 * @access  Super Admin, Admin, Seller, Consumer
 */
router.post(
  '/:code/validate',
  authorize('super_admin', 'admin', 'seller', 'consumer'),
  couponController.validateCoupon
);

export default router;
